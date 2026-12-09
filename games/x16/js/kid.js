'use strict';
/* 友だち（5歳児）— 描画と動き */

const CAT_LOOKS = {
  black: { body: '#2e2c33', pants: '#25232a', ear: '#26252b', ear2: '#26252b', earIn: '#e7a0ab', tail: '#2b2a30', tip: null, stripe: null, belly: null, collar: '#e0344a' },
  orange: { body: '#e48d3e', pants: '#8f5427', ear: '#e3893b', ear2: '#e3893b', earIn: '#f6b7a9', tail: '#e48d3e', tip: '#f7e6cf', stripe: '#b5601f', belly: '#f8e3c6', collar: '#3a7be0' },
  white: { body: '#f3f0ea', pants: '#d7d1c8', ear: '#f6f3ee', ear2: '#f6f3ee', earIn: '#f2a6b2', tail: '#f3f0ea', tip: null, stripe: null, belly: null, collar: '#f0a020', bow: '#ff7f9f' },
  gray: { body: '#8c9097', pants: '#53565d', ear: '#858991', ear2: '#858991', earIn: '#e8a8b1', tail: '#8c9097', tip: '#ecedef', stripe: '#575b63', belly: '#dfe0e3', collar: '#2fae6e' },
  calico: { body: '#f6f0e6', pants: '#3b3534', ear: '#df8a3c', ear2: '#2f2b2b', earIn: '#f2a8ae', tail: '#df8a3c', tip: '#2f2b2b', stripe: null, belly: null, collar: '#b14fd8', patches: ['#df8a3c', '#2f2b2b'] },
};

const KID_DEFS = [
  { girl: true, skin: '#f7d4bb', hair: '#3b2419', style: 'twintails', tie: '#ff5f86', eye: '#4a2c19', cat: 'black', shoe: '#ff6f86', pitch: 1.12 },
  { girl: false, skin: '#efc7a4', hair: '#1d1916', style: 'short', tie: null, eye: '#2e1d12', cat: 'orange', shoe: '#3f8be0', pitch: 0.98 },
  { girl: true, skin: '#f9ddca', hair: '#6a4126', style: 'bob', tie: '#ffd23f', eye: '#5a3720', cat: 'white', shoe: '#f2b51f', pitch: 1.2 },
  { girl: false, skin: '#c48a62', hair: '#1f140e', style: 'curly', tie: null, eye: '#26160a', cat: 'gray', shoe: '#2fb071', pitch: 0.92 },
  { girl: true, skin: '#f2c8a6', hair: '#2b1b12', style: 'ponytail', tie: '#5ac8ff', eye: '#3a2412', cat: 'calico', shoe: '#a678ea', pitch: 1.06 },
];

/* 頬のひげの位置（右側。左は x を反転） */
const WHISKER_SLOTS = [
  { a: [25, 22], c: [46, 14], b: [67, 12] },
  { a: [27, 32], c: [48, 31], b: [70, 31] },
  { a: [25, 42], c: [46, 47], b: [66, 52] },
];

function rotAround(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

let GRAIN = null, GRAIN_PAT = null;
function grainPattern(ctx) {
  if (!GRAIN_PAT) GRAIN_PAT = ctx.createPattern(GRAIN, 'repeat');
  return GRAIN_PAT;
}

class Kid {
  constructor(def, idx) {
    Object.assign(this, def);
    this.idx = idx;
    this.look = CAT_LOOKS[def.cat];
    this.x = 0; this.y = 0; this.s = 1; this.row = 0;
    this.state = 'wait';
    this.t = Math.random() * 10;
    this.breathPh = Math.random() * TAU;
    this.whiskers = [];
    this.raw = null;
    this.nose = 0;
    this.band = 0;
    this.catT = 0;
    this.trT = 0;
    this.p = { lean: 0, tilt: 0, yaw: 0, nod: 0, eye: 1, eyeSmile: 0, brow: 0, mOpen: 0, mWide: 0, mSmile: 0.35, blush: 0.25, shrug: 0, bounce: 0, gx: 0, gy: 0, tongue: 0 };
    this.tg = Object.assign({}, this.p);
    this.hands = {
      L: { x: -62, y: -62, vx: 0, vy: 0, curl: 0.4 },
      R: { x: 62, y: -62, vx: 0, vy: 0, curl: 0.4 },
    };
    this.earL = new Spring(0, 230, 8);
    this.earR = new Spring(0, 230, 8);
    this.bell = new Spring(0, 90, 5);
    this.hairSw = new Spring(0, 60, 4);
    this.lastHead = null;
    this.tail = [];
    for (let i = 0; i <= 10; i++) this.tail.push([50 + i * 10, -22]);
    this.blinkT = rand(1, 4);
    this.blinkA = 9;
    this.blinkDur = 0.16;
    this.act = null;
    this.actWait = rand(1.5, 4);
    this.gaze = null;
    this.gazeT = 0;
    this.react = null;
    this.hinted = false;
    this.petAmt = 0;
    this.purrT = 0;
    this.giggleT = 0;
    this.sparks = [];
    this.g = {};
    this.seed = idx * 101 + 7;
    if (!GRAIN) GRAIN = makeGrainCanvas(96, 5, 0.5);
    this.computeGeom();
  }

  place(x, y, s, row) { this.x = x; this.y = y; this.s = s; this.row = row || 0; }

  /* 頭の中心（世界座標） */
  headWorld() {
    const g = this.g;
    return { x: this.x + g.hx * this.s, y: this.y + g.hy * this.s, rot: g.tilt };
  }
  worldToHead(wx, wy) {
    const g = this.g;
    const lx = (wx - this.x) / this.s - g.hx, ly = (wy - this.y) / this.s - g.hy;
    const c = Math.cos(-g.tilt), sn = Math.sin(-g.tilt);
    return [lx * c - ly * sn, lx * sn + ly * c];
  }
  headToWorld(px, py) {
    const g = this.g;
    const c = Math.cos(g.tilt), sn = Math.sin(g.tilt);
    return [this.x + (g.hx + px * c - py * sn) * this.s, this.y + (g.hy + px * sn + py * c) * this.s];
  }
  contains(wx, wy, pad = 1) {
    const lx = (wx - this.x) / this.s, ly = (wy - this.y) / this.s;
    if (lx > -150 * pad && lx < 150 * pad && ly > -440 - 40 * pad && ly < 10) return true;
    return false;
  }

  /* ---------- 落書き ---------- */
  sideCount(side) { return this.whiskers.filter((w) => w.side === side).length; }
  userCount() { return this.whiskers.filter((w) => w.user).length; }

  beginStroke(hp) { this.raw = [hp]; }
  addStroke(hp) {
    if (!this.raw) return;
    const l = this.raw[this.raw.length - 1];
    if (Math.hypot(hp[0] - l[0], hp[1] - l[1]) > 1.2) this.raw.push(hp);
  }
  endStroke() {
    const raw = this.raw; this.raw = null;
    if (!raw) return false;
    const len = pathLen(raw);
    let cx = 0, cy = 0;
    raw.forEach((p) => { cx += p[0]; cy += p[1]; });
    cx /= raw.length; cy /= raw.length;
    if (len < 14) return this.autoWhisker(cx, cy, true);
    let side = cx < 0 ? -1 : 1;
    if (this.sideCount(side) >= 3) side = -side;
    if (this.sideCount(side) >= 3) return false;
    const slot = this.freeSlot(side, cy);
    let from = resample(raw, 18);
    // 線の向きを鼻側→外側にそろえる
    const a = from[0], b = from[from.length - 1];
    if (Math.abs(a[0]) > Math.abs(b[0])) from.reverse();
    const to = this.slotPts(side, slot);
    this.whiskers.push({ side, slot, from, to, t: 0, reveal: 1, user: true, w: rand(3.4, 4) });
    return true;
  }
  autoWhisker(x, y, user) {
    let side = x < 0 ? -1 : 1;
    if (this.sideCount(side) >= 3) side = -side;
    if (this.sideCount(side) >= 3) return false;
    const slot = this.freeSlot(side, y);
    const to = this.slotPts(side, slot);
    this.whiskers.push({ side, slot, from: to, to, t: 1, reveal: 0, user: !!user, w: rand(3.4, 4) });
    return true;
  }
  freeSlot(side, y) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < 3; i++) {
      if (this.whiskers.some((w) => w.side === side && w.slot === i)) continue;
      const d = Math.abs(y - WHISKER_SLOTS[i].c[1]);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  slotPts(side, slot) {
    const S = WHISKER_SLOTS[slot];
    const r = rng(this.seed + slot * 13 + (side > 0 ? 5 : 0));
    const ph = r() * TAU, amp = 0.6 + r() * 0.6;
    const out = [];
    for (let i = 0; i < 18; i++) {
      const u = i / 17;
      const x = (1 - u) * (1 - u) * S.a[0] + 2 * u * (1 - u) * S.c[0] + u * u * S.b[0];
      const y = (1 - u) * (1 - u) * S.a[1] + 2 * u * (1 - u) * S.c[1] + u * u * S.b[1];
      out.push([x * side, y + Math.sin(u * 7 + ph) * amp]);
    }
    return out;
  }
  /* 3本目で完成：反対側を埋めて鼻をぬる */
  completeFace() {
    const jobs = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        if (!this.whiskers.some((w) => w.side === side && w.slot === i)) jobs.push({ side, slot: i });
      }
    }
    return jobs;
  }
  addFillWhisker(side, slot) {
    const to = this.slotPts(side, slot);
    this.whiskers.push({ side, slot, from: to, to, t: 1, reveal: 0, user: false, w: rand(3.4, 4) });
  }
  wipe() {
    this.whiskers = []; this.nose = 0;
  }

  /* ---------- 動き ---------- */
  startTransform() { this.state = 'transform'; this.trT = 0; this.act = null; this.popped = false; this.meowed = false; }
  doAction(name, opts) {
    if (this.state !== 'cat') return;
    this.act = Object.assign({ name, t: 0, dur: ({ wash: 3, stretch: 2.4, beckon: 2.2, knead: 2.6, tilt: 1.5, meow: 1.3, bat: 0.8, purr: 2.2, hop: 0.9 })[name] || 2 }, opts || {});
    if (name === 'meow') { this.act.sound = true; }
  }
  setReact(kind, target, dur) { this.react = { kind, target, t: 0, dur: dur || 2.5 }; }

  update(dt, W) {
    const P = this.p, T = this.tg;
    this.t += dt;
    this.breathPh += dt * TAU / (this.state === 'cat' ? 3.3 : 3.9);
    // 既定の目標
    T.lean = 0; T.tilt = 0; T.yaw = 0; T.nod = 0; T.eye = 1; T.eyeSmile = 0; T.brow = 0;
    T.mOpen = 0; T.mWide = 0; T.mSmile = 0.35; T.blush = 0.28; T.shrug = 0; T.bounce = 0; T.tongue = 0;
    let gazeTarget = null; // 世界座標 or null(正面)
    let hL = [-62, -64], hR = [62, -64], cL = 0.45, cR = 0.45;
    const hw = this.headWorld();
    const s = this.s;

    // まばたき
    this.blinkT -= dt;
    if (this.blinkT < 0) {
      this.blinkA = 0;
      this.blinkDur = this.state === 'cat' && Math.random() < 0.3 ? 0.7 : 0.16;
      this.blinkT = rand(2.2, 5.5);
    }
    this.blinkA += dt;

    // 興奮の反応（他の子の変身・幕あき）
    if (this.react) {
      this.react.t += dt;
      if (this.react.t > this.react.dur) this.react = null;
    }

    if (this.state === 'wait') {
      // 膝の上でカチューシャを持つ
      const ends = this.bandEnds(0);
      hL = ends[0]; hR = ends[1]; cL = cR = 0.5;
      T.mSmile = 0.4;
      this.gazeT -= dt;
      if (this.gazeT < 0) {
        this.gazeT = rand(1.4, 3.6);
        const r = Math.random();
        if (r < 0.38) this.gaze = null;
        else if (r < 0.7) {
          const others = W.kids.filter((k) => k !== this);
          const cats = others.filter((k) => k.state === 'cat');
          const k = pick(cats.length && Math.random() < 0.7 ? cats : others);
          this.gaze = { kid: k };
        } else if (r < 0.88) this.gaze = { x: W.stageC.x + rand(-200, 200), y: W.stageC.y };
        else this.gaze = { x: W.L.windows[Math.random() < 0.5 ? 0 : 1].cx, y: W.L.windows[0].cy };
      }
      gazeTarget = this.resolveGaze();
      if (W.pointer && W.mode === 'wide') gazeTarget = W.pointer;
      // 「つぎはわたし！」と手をふる
      if (this.hinted && W.mode === 'wide') {
        const ph = (this.t % 4.2) / 4.2;
        if (ph > 0.55) {
          const u = (ph - 0.55) / 0.45;
          const up = Math.sin(u * Math.PI);
          hR = [lerp(hR[0], 92, up), lerp(hR[1], -318, up) + Math.sin(this.t * 13) * 5 * up];
          hR[0] += Math.sin(this.t * 11) * 14 * up;
          cR = 0.1;
          T.mSmile = 0.8; T.mOpen = 0.25 * up; T.eyeSmile = 0.25 * up; T.brow = 0.4 * up;
          T.tilt = 0.08 * up;
          T.bounce = Math.abs(Math.sin(this.t * 6)) * -6 * up;
          gazeTarget = null;
        }
      }
      // わくわくゆれ
      T.lean = Math.sin(this.t * 0.9 + this.idx) * 0.02;
      if (this.react) this.applyReact(T, (g) => { gazeTarget = g; });
    } else if (this.state === 'draw') {
      const ends = this.bandEnds(0);
      hL = ends[0]; hR = ends[1]; cL = cR = 0.5;
      T.mSmile = 0.65; T.blush = 0.45;
      if (W.pencilWorld) gazeTarget = W.pencilWorld;
      if (W.drawing) {
        T.eyeSmile = 0.62; T.mSmile = 0.95; T.mOpen = 0.22 + Math.abs(Math.sin(this.t * 9)) * 0.12;
        T.shrug = 0.9; T.blush = 0.85; T.tilt = (W.drawSide || 1) * -0.035;
        this.giggleT -= dt;
        if (this.giggleT < 0) { this.giggleT = rand(1.1, 2.2); Snd.giggle(this.pitch); }
      } else {
        this.giggleT = Math.min(this.giggleT, 0.25);
      }
      T.lean = 0; T.bounce = 0;
    } else if (this.state === 'transform') {
      this.trT += dt;
      const t = this.trT;
      T.blush = 0.7;
      gazeTarget = null;
      if (t < 1.0) {
        T.eye = 1; T.brow = 1; T.mOpen = 0.35; T.mWide = 0; T.mSmile = 0.5;
        if (t > 0.55 && t < 0.72) T.eye = 0;
        const ends = this.bandEnds(0); hL = ends[0]; hR = ends[1]; cL = cR = 0.5;
      } else if (t < 1.85) {
        const u = easeInOut(invLerp(1.0, 1.75, t));
        this.band = u;
        const ends = this.bandEnds(u); hL = ends[0]; hR = ends[1]; cL = cR = 0.55;
        T.mSmile = 0.9; T.mOpen = 0.2; T.eyeSmile = 0.3; T.brow = 0.5;
        T.nod = -0.15 * Math.sin(u * Math.PI);
      } else {
        this.band = 1;
        if (!this.popped) {
          this.popped = true;
          this.earL.kick(-9); this.earR.kick(9);
          Snd.pop(); Snd.jingle();
          this.burst(0, -100, 10);
        }
        this.catT = Math.min(1, this.catT + dt * 1.6);
        hL = [-86, -298]; hR = [86, -298]; cL = cR = 1;
        if (t > 2.25) {
          if (!this.meowed) { this.meowed = true; Snd.meow(this.pitch, 0.75, 0.34); }
          const u = invLerp(2.25, 3.1, t);
          T.mOpen = 0.8 * Math.sin(Math.min(1, u * 1.4) * Math.PI); T.mWide = 0.25; T.mSmile = 0.6;
          T.eyeSmile = 0.55; T.lean = 0.04 * Math.sin(u * Math.PI);
        } else {
          T.mSmile = 0.95; T.eyeSmile = 0.4;
        }
        if (t > 3.3) {
          this.state = 'cat'; this.catT = 1; this.actWait = rand(1.5, 3);
        }
      }
    } else if (this.state === 'cat') {
      hL = [-76, -74]; hR = [76, -74]; cL = cR = 1;
      T.mSmile = 0.6; T.blush = 0.4;
      this.gazeT -= dt;
      if (this.gazeT < 0) {
        this.gazeT = rand(1.2, 3.2);
        const r = Math.random();
        if (r < 0.4) this.gaze = null;
        else if (r < 0.75) this.gaze = { kid: pick(W.kids.filter((k) => k !== this)) };
        else this.gaze = { x: W.stageC.x + rand(-250, 250), y: W.stageC.y + rand(-80, 60) };
      }
      gazeTarget = this.resolveGaze();
      // 動く毛糸玉をつい目で追う
      let near = null, nd = 1e9;
      for (const y of W.yarns) {
        const sp = Math.hypot(y.vx, y.vy);
        const d = Math.hypot(y.x - this.x, y.y - this.y);
        if (sp > 30 && d < 900 && d < nd) { nd = d; near = y; }
      }
      if (near) gazeTarget = { x: near.x, y: near.y - near.r };
      if (W.pointer && W.mode === 'wide' && !near) gazeTarget = W.pointer;
      // 音楽にあわせて頭をゆらす
      if (W.beat >= 0) {
        const b = W.beat;
        const pulse = Math.pow(1 - (b % 1), 3);
        T.nod += 0.05 * pulse;
        T.tilt += Math.sin(b * Math.PI) * 0.05;
      }
      // ふだんの猫らしさ
      T.tilt += Math.sin(this.t * 0.7 + this.idx * 2) * 0.04;
      if (Math.random() < dt * 0.25) (Math.random() < 0.5 ? this.earL : this.earR).kick(rand(-8, 8));
      // 行動
      if (!this.act && !W.dance) {
        this.actWait -= dt;
        if (this.actWait < 0) {
          this.actWait = rand(2.5, 6);
          if (near && nd < 360 * s) this.doAction('bat', { target: near });
          else this.doAction(pick(['wash', 'wash', 'stretch', 'beckon', 'knead', 'tilt', 'tilt', 'beckon', 'hop']));
        }
        if (near && nd < 260 * s && Math.random() < dt * 2) this.doAction('bat', { target: near });
      }
      if (W.dance) {
        const r = this.dance(W, T);
        hL = r.hL; hR = r.hR; cL = cR = 1;
        if (r.gaze !== undefined) gazeTarget = r.gaze;
      } else if (this.act) {
        const r = this.runAct(dt, T, W, hL, hR);
        hL = r.hL; hR = r.hR;
        if (r.gaze !== undefined) gazeTarget = r.gaze;
        if (r.cL !== undefined) cL = r.cL;
        if (r.cR !== undefined) cR = r.cR;
      }
      if (this.react) this.applyReact(T, (g) => { gazeTarget = g; });
    }

    // なでなで → ごろごろ
    if (this.purrT > 0) {
      this.purrT -= dt;
      T.eyeSmile = Math.max(T.eyeSmile, 0.8); T.mSmile = 0.95; T.blush = 0.8; T.tilt += 0.12 * (this.petSide || 1);
      T.shrug = 0.3;
    }
    this.petAmt = Math.max(0, this.petAmt - dt * 60);

    // 視線
    let gx = 0, gy = 0.05;
    if (gazeTarget) {
      gx = (gazeTarget.x - hw.x) / (300 * s);
      gy = (gazeTarget.y - hw.y) / (300 * s);
      const l = Math.hypot(gx, gy);
      if (l > 1) { gx /= l; gy /= l; }
    }
    T.gx = gx; T.gy = gy;
    const turn = this.state === 'draw' ? 0 : 1;
    T.yaw += gx * 0.75 * turn;
    T.nod += gy * 0.12 * turn;
    T.tilt += gx * 0.03 * turn;

    // なめらかに
    const rates = { lean: 5, tilt: 5, yaw: 4, nod: 5, eye: 18, eyeSmile: 10, brow: 8, mOpen: 14, mWide: 10, mSmile: 7, blush: 3, shrug: 8, bounce: 14, gx: 9, gy: 9, tongue: 12 };
    for (const k in P) P[k] = damp(P[k], T[k], rates[k] || 8, dt);

    // 手（ばね）
    this.moveHand(this.hands.L, hL, cL, dt);
    this.moveHand(this.hands.R, hR, cR, dt);

    this.computeGeom();

    // 頭の動きで耳・髪・鈴がゆれる
    const g = this.g;
    if (this.lastHead) {
      const vx = (g.hx - this.lastHead[0]) / Math.max(dt, 1e-3);
      const vt = (g.tilt - this.lastHead[1]) / Math.max(dt, 1e-3);
      this.earL.kick(-vx * 0.004 * dt * 60 - vt * 0.05);
      this.earR.kick(-vx * 0.004 * dt * 60 - vt * 0.05);
      this.hairSw.kick(-vx * 0.006 * dt * 60 - vt * 0.08);
      this.bell.kick(-vx * 0.01 * dt * 60);
    }
    this.lastHead = [g.hx, g.tilt];
    this.earL.update(dt); this.earR.update(dt); this.hairSw.update(dt); this.bell.update(dt);
    this.hairSw.v = clamp(this.hairSw.v, -0.6, 0.6);

    // しっぽ
    this.updateTail(dt, W);

    // 落書きのアニメ
    for (const w of this.whiskers) {
      if (w.t < 1) w.t = Math.min(1, w.t + dt / 0.38);
      if (w.reveal < 1) w.reveal = Math.min(1, w.reveal + dt / 0.22);
    }
    for (const sp of this.sparks) { sp.t += dt; }
    this.sparks = this.sparks.filter((sp) => sp.t < sp.life);
  }

  resolveGaze() {
    if (!this.gaze) return null;
    if (this.gaze.kid) { const h = this.gaze.kid.headWorld(); return { x: h.x, y: h.y }; }
    return this.gaze;
  }
  applyReact(T, setGaze) {
    const r = this.react;
    const u = r.t / r.dur;
    const k = Math.sin(Math.min(1, u * 1.3) * Math.PI);
    if (r.target) setGaze(r.target.kid ? (() => { const h = r.target.kid.headWorld(); return { x: h.x, y: h.y }; })() : r.target);
    if (r.kind === 'wow') {
      T.mOpen = Math.max(T.mOpen, 0.45 * k); T.mWide = 0; T.brow = Math.max(T.brow, k); T.eye = 1;
      T.bounce = -Math.abs(Math.sin(this.t * 7)) * 5 * k;
    } else if (r.kind === 'yay') {
      T.mOpen = Math.max(T.mOpen, 0.4 * k); T.mSmile = 1; T.eyeSmile = Math.max(T.eyeSmile, 0.5 * k);
      T.bounce = -Math.abs(Math.sin(this.t * 9)) * 9 * k;
    }
  }

  moveHand(h, tgt, curl, dt) {
    const k = 170, d = 20;
    const ax = (tgt[0] - h.x) * k - h.vx * d;
    const ay = (tgt[1] - h.y) * k - h.vy * d;
    h.vx += ax * dt; h.vy += ay * dt;
    h.x += h.vx * dt; h.y += h.vy * dt;
    h.curl = damp(h.curl, curl, 10, dt);
  }

  /* カチューシャの両端（手でつかむ位置） u=0 ひざ, 1 頭 */
  bandFrame(u) {
    const g = this.g;
    const lap = { x: 0, y: -48, r: 0, sc: 0.72, sy: 0.5 };
    if (!g.hx && g.hx !== 0) return lap;
    const head = { x: g.hx, y: g.hy, r: g.tilt, sc: 1, sy: 1 };
    const e = u;
    return {
      x: lerp(lap.x, head.x, e),
      y: lerp(lap.y, head.y, e) - Math.sin(e * Math.PI) * 60,
      r: lerp(lap.r, head.r, e),
      sc: lerp(lap.sc, head.sc, e),
      sy: lerp(lap.sy, head.sy, Math.min(1, e * 1.6)),
    };
  }
  bandEnds(u) {
    const f = this.bandFrame(u);
    const out = [];
    for (const side of [-1, 1]) {
      const px = side * 82, py = -46 * f.sy;
      const c = Math.cos(f.r), sn = Math.sin(f.r);
      out.push([f.x + (px * c - py * sn) * f.sc, f.y + (px * sn + py * c) * f.sc + 8]);
    }
    return out;
  }

  computeGeom() {
    const P = this.p, g = this.g;
    const br = Math.sin(this.breathPh);
    const lift = br * 1.6 + P.bounce;
    const lean = P.lean;
    const piv = [0, -50];
    const tf = (x, y) => { const r = rotAround(x, y, piv[0], piv[1], lean); return [r[0], r[1] + lift]; };
    g.lean = lean; g.lift = lift; g.tf = tf;
    const sh = P.shrug * 9 + br * 1.0;
    g.shL = tf(-58, -222 - sh);
    g.shR = tf(58, -222 - sh);
    const head = tf(P.yaw * 6, -333 + P.nod * 26 - P.shrug * 4);
    g.hx = head[0]; g.hy = head[1];
    g.tilt = P.tilt + lean * 0.7;
    // 腕
    for (const side of ['L', 'R']) {
      const sx = side === 'L' ? g.shL : g.shR;
      const h = this.hands[side];
      const sgn = side === 'L' ? -1 : 1;
      const a = ik2(sx[0], sx[1], h.x, h.y, 82, 76, 1);
      const b = ik2(sx[0], sx[1], h.x, h.y, 82, 76, -1);
      const sa = a.ex * sgn + a.ey * 0.5, sb = b.ex * sgn + b.ey * 0.5;
      const r = sa > sb ? a : b;
      g['arm' + side] = { sx: sx[0], sy: sx[1], ex: r.ex, ey: r.ey, hx: r.hx, hy: r.hy };
    }
  }

  updateTail(dt, W) {
    const N = this.tail.length;
    const root = this.g.tf ? this.g.tf(50, -44) : [50, -44];
    const down = [], up = [];
    let x = root[0], y = root[1];
    down.push([x, y]); up.push([x, y]);
    for (let i = 1; i < N; i++) {
      const u = i / (N - 1);
      down.push([root[0] + i * 6, root[1] + 24 + u * 4 - Math.sin(u * 3) * 3]);
    }
    const sw = Math.sin(this.t * 1.9) * 0.22 + (this.act && this.act.name === 'bat' ? Math.sin(this.t * 14) * 0.2 : 0);
    let a = -0.05;
    for (let i = 1; i < N; i++) {
      const u = i / (N - 1);
      a += -0.2 - u * 0.03 + sw * (0.25 + u * 0.6) * 0.4 + Math.sin(this.t * 2.3 - u * 3) * 0.07 * u;
      x += Math.cos(a) * 17; y += Math.sin(a) * 17;
      up.push([x, y]);
    }
    const c = this.catT;
    for (let i = 0; i < N; i++) {
      const tx = lerp(down[i][0], up[i][0], c), ty = lerp(down[i][1], up[i][1], c);
      const rate = 14 - i * 0.9;
      this.tail[i][0] = damp(this.tail[i][0], tx, rate, dt);
      this.tail[i][1] = damp(this.tail[i][1], ty, rate, dt);
    }
    this.tail[0] = [root[0], root[1]];
  }

  runAct(dt, T, W, hL, hR) {
    const A = this.act;
    A.t += dt;
    const u = A.t / A.dur;
    const out = { hL, hR };
    const k = Math.sin(Math.min(1, u) * Math.PI);
    const kk = smooth(clamp(Math.min(u * 4, (1 - u) * 4), 0, 1));
    switch (A.name) {
      case 'wash': {
        // 手をなめて顔をこする
        out.gaze = null;
        if (u < 0.28) {
          const e = smooth(invLerp(0, 0.18, u));
          out.hR = [lerp(hR[0], 14, e), lerp(hR[1], -296, e)];
          T.tongue = invLerp(0.12, 0.2, u) * (1 - invLerp(0.24, 0.28, u));
          T.mOpen = 0.25 * T.tongue; T.eye = 0.35; T.eyeSmile = 0.3;
        } else if (u < 0.88) {
          const a = (u - 0.28) * TAU * 3.2;
          out.hR = [66 + Math.cos(a) * 16, -350 + Math.sin(a) * 16];
          T.tilt = 0.22; T.eyeSmile = 0.75; T.mSmile = 0.7;
        } else {
          T.eyeSmile = 0.4;
        }
        out.cR = 1;
        break;
      }
      case 'stretch': {
        // のび〜
        const e = smooth(clamp(Math.min(u * 3, (1 - u) * 3), 0, 1));
        out.hL = [lerp(hL[0], -58, e), lerp(hL[1], -418, e)];
        out.hR = [lerp(hR[0], 58, e), lerp(hR[1], -418, e)];
        out.cL = out.cR = lerp(1, 0.2, e);
        T.lean = -0.05 * e; T.nod = -0.35 * e;
        T.mOpen = 0.95 * e; T.mWide = 0.35 * e; T.mSmile = 0.1; T.eye = 1 - e;
        T.shrug = 0.6 * e;
        if (u > 0.82) T.tilt = Math.sin(A.t * 30) * 0.08 * (1 - u) * 5;
        out.gaze = null;
        break;
      }
      case 'beckon': {
        // まねきねこ
        const e = kk;
        out.hR = [lerp(hR[0], 86, e), lerp(hR[1], -316, e) + Math.sin(A.t * 11) * 13 * e];
        T.eyeSmile = 0.6 * e; T.mSmile = 0.9; T.tilt = 0.12 * e;
        out.gaze = null;
        break;
      }
      case 'knead': {
        // ふみふみ
        const e = kk;
        out.hL = [lerp(hL[0], -36, e), lerp(hL[1], -104, e) + Math.sin(A.t * 7) * 12 * e];
        out.hR = [lerp(hR[0], 36, e), lerp(hR[1], -104, e) + Math.sin(A.t * 7 + Math.PI) * 12 * e];
        T.eye = 0.45; T.eyeSmile = 0.5; T.mSmile = 0.8; T.nod = 0.12 * e;
        this.kneadLv = 0.35 * e;
        break;
      }
      case 'tilt': {
        // くびかしげ
        if (!A.dir) { A.dir = Math.random() < 0.5 ? -1 : 1; (A.dir < 0 ? this.earL : this.earR).kick(10 * A.dir); }
        T.tilt = 0.3 * A.dir * k; T.brow = 0.8 * k; T.eye = 1; T.mSmile = 0.3;
        out.gaze = { x: this.headWorld().x + A.dir * 200, y: this.headWorld().y - 120 };
        break;
      }
      case 'meow': {
        if (A.sound) { A.sound = false; Snd.meow(this.pitch * rand(0.96, 1.05), 0.6, 0.3); }
        const e = kk;
        out.hL = [lerp(hL[0], -86, e), lerp(hL[1], -298, e)];
        out.hR = [lerp(hR[0], 86, e), lerp(hR[1], -298, e)];
        const m = Math.sin(clamp(u * 1.6, 0, 1) * Math.PI);
        T.mOpen = 0.8 * m; T.mWide = 0.2; T.eyeSmile = 0.55 * e; T.lean = 0.04 * e;
        out.gaze = null;
        break;
      }
      case 'bat': {
        // 毛糸玉にちょいちょい
        const tg = A.target;
        const dir = tg && tg.x < this.x ? -1 : 1;
        const e = Math.sin(Math.min(1, u) * Math.PI);
        const hand = dir < 0 ? 'hL' : 'hR';
        const base = dir < 0 ? hL : hR;
        out[hand] = [lerp(base[0], dir * 140, e), lerp(base[1], -70, e)];
        T.lean = 0.06 * e * dir; T.eye = 1; T.brow = 0.6; T.mSmile = 0.5;
        if (tg) out.gaze = { x: tg.x, y: tg.y };
        if (!A.hit && u > 0.45 && tg) {
          A.hit = true;
          const d = Math.hypot(tg.x - (this.x + dir * 140 * this.s), tg.y - this.y);
          if (d < 200 * this.s) { tg.vx += dir * rand(160, 260); tg.vy += rand(-60, 60); Snd.boing(); }
        }
        break;
      }
      case 'purr': {
        T.eyeSmile = 0.85; T.mSmile = 0.95; T.blush = 0.8;
        break;
      }
      case 'hop': {
        // うれしくてぴょこん
        const e = Math.sin(Math.min(1, u) * Math.PI);
        T.bounce = -18 * e; T.eyeSmile = 0.6 * e; T.mSmile = 1; T.mOpen = 0.3 * e;
        out.hL = [lerp(hL[0], -78, e), lerp(hL[1], -250, e)];
        out.hR = [lerp(hR[0], 78, e), lerp(hR[1], -250, e)];
        break;
      }
    }
    if (A.t >= A.dur) { this.act = null; this.kneadLv = 0; }
    return out;
  }

  /* 発表会のおどり（拍に合わせる） */
  dance(W, T) {
    const b = Math.max(0, W.beat - W.danceStart);
    const out = {};
    const i = this.order || 0;
    const sideSw = Math.sin(b * Math.PI);
    let hL = [-76, -74], hR = [76, -74];
    if (b < 8) {
      // 左右にゆれて交互にまねき
      T.lean = sideSw * 0.07;
      T.tilt = sideSw * 0.1;
      const up = (Math.floor(b) % 2 === 0);
      const wv = Math.sin((b % 1) * Math.PI);
      if (up) hR = [86, -300 - wv * 18]; else hL = [-86, -300 - wv * 18];
      T.mSmile = 0.95; T.eyeSmile = 0.5;
      out.gaze = null;
    } else if (b < 12) {
      // 順番に「にゃー」
      const my = 8 + i * 0.55;
      const lu = b - my;
      if (lu >= 0 && lu < 0.08 && !this._dm) { this._dm = true; Snd.meow(this.pitch, 0.5, 0.22); }
      const m = lu > 0 && lu < 1.4 ? Math.sin((lu / 1.4) * Math.PI) : 0;
      hL = [-86, -298]; hR = [86, -298];
      T.mOpen = 0.8 * m; T.mWide = 0.2; T.eyeSmile = 0.4 + m * 0.2; T.lean = 0.03 * m;
      out.gaze = null;
    } else if (b < 15) {
      // みんなでのび〜
      this._dm = false;
      const e = Math.sin(clamp((b - 12) / 3, 0, 1) * Math.PI);
      hL = [-58, lerp(-200, -418, e)]; hR = [58, lerp(-200, -418, e)];
      T.nod = -0.25 * e; T.mOpen = 0.3 * e; T.mSmile = 1; T.eyeSmile = 0.7 * e;
      out.gaze = null;
    } else {
      // きめポーズ
      hL = [-86, -300]; hR = [86, -300];
      T.mSmile = 1; T.mOpen = 0.3; T.eyeSmile = 0.7; T.tilt = (i % 2 ? 1 : -1) * 0.12;
      out.gaze = null;
    }
    out.hL = hL; out.hR = hR;
    return out;
  }

  burst(hx, hy, n) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.4;
      this.sparks.push({ x: hx, y: hy, vx: Math.cos(a) * rand(60, 140), vy: Math.sin(a) * rand(60, 140), t: 0, life: rand(0.6, 1.0), s: rand(5, 10) });
    }
  }

  /* ======================= 描画 ======================= */
  draw(ctx, W) {
    const g = this.g, P = this.p, L = this.look;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.s, this.s);

    // 床の影
    let sg = ctx.createRadialGradient(0, -4, 10, 0, -4, 160);
    sg.addColorStop(0, 'rgba(40,25,15,0.38)');
    sg.addColorStop(0.55, 'rgba(40,25,15,0.16)');
    sg.addColorStop(1, 'rgba(40,25,15,0)');
    ctx.fillStyle = sg;
    ctx.save(); ctx.scale(1, 0.2); ctx.beginPath(); ctx.arc(0, -20, 160, 0, TAU); ctx.fill(); ctx.restore();

    this.drawTail(ctx);
    if (this.style === 'ponytail') this.inHead(ctx, () => this.drawPonytail(ctx));
    this.drawUpperArm(ctx, 'L');
    this.drawUpperArm(ctx, 'R');
    this.drawNeck(ctx);
    this.drawTorso(ctx);
    if (this.style === 'twintails') this.inHead(ctx, () => this.drawPigtails(ctx));
    this.drawLap(ctx);
    // ひざのカチューシャ
    if (this.band < 0.001) this.drawBandAt(ctx, 0);
    this.drawHead(ctx);
    this.drawArm(ctx, 'L');
    this.drawArm(ctx, 'R');
    if (this.band > 0.001 && this.band < 0.999) this.drawBandAt(ctx, this.band);
    // きらきら
    if (this.sparks.length) {
      this.inHead(ctx, () => {
        for (const sp of this.sparks) {
          const u = sp.t / sp.life;
          drawGlint(ctx, sp.x + sp.vx * sp.t, sp.y + sp.vy * sp.t, sp.s * (1 - u * 0.5), 1 - u);
        }
      });
    }
    ctx.restore();
  }

  inHead(ctx, fn) {
    const g = this.g;
    ctx.save();
    ctx.translate(g.hx, g.hy);
    ctx.rotate(g.tilt);
    fn();
    ctx.restore();
  }

  drawTail(ctx) {
    const L = this.look, pts = this.tail;
    const N = pts.length;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 影側
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < N - 1; i++) {
        const u = i / (N - 1);
        const w = lerp(25, 17, u);
        let col = L.tail;
        if (L.tip && i >= N - 3) col = L.tip;
        if (this.cat === 'calico' && i >= 3 && i <= 5) col = L.patches[1];
        ctx.strokeStyle = pass === 0 ? shade(col, -0.28) : shade(col, 0.08);
        ctx.lineWidth = pass === 0 ? w + 2 : w * 0.62;
        ctx.beginPath();
        const ox = pass === 1 ? -2 : 0, oy = pass === 1 ? -2.5 : 0;
        ctx.moveTo(pts[i][0] + ox, pts[i][1] + oy);
        ctx.lineTo(pts[i + 1][0] + ox, pts[i + 1][1] + oy);
        ctx.stroke();
      }
    }
    if (L.stripe) {
      ctx.strokeStyle = shade(L.stripe, 0, 0.85);
      ctx.lineCap = 'butt';
      for (let i = 1; i < N - 2; i += 2) {
        const a = pts[i], b = pts[i + 1];
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const w = lerp(25, 17, i / (N - 1));
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(mx - Math.sin(ang) * w * 0.48, my + Math.cos(ang) * w * 0.48);
        ctx.lineTo(mx + Math.sin(ang) * w * 0.48, my - Math.cos(ang) * w * 0.48);
        ctx.stroke();
      }
      ctx.lineCap = 'round';
    }
  }

  drawNeck(ctx) {
    const g = this.g;
    const top = [g.hx, g.hy + 60];
    const base = g.tf(0, -236);
    ctx.save();
    const gr = ctx.createLinearGradient(0, top[1], 0, base[1]);
    gr.addColorStop(0, shade(this.skin, -0.32));
    gr.addColorStop(0.45, shade(this.skin, -0.12));
    gr.addColorStop(1, shade(this.skin, -0.05));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(top[0] - 19, top[1]);
    ctx.lineTo(top[0] + 19, top[1]);
    ctx.lineTo(base[0] + 20, base[1]);
    ctx.lineTo(base[0] - 20, base[1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  torsoPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(-58, -40);
    ctx.bezierCurveTo(-61, -110, -66, -170, -63, -206);
    ctx.quadraticCurveTo(-62, -234, -38, -240);
    ctx.lineTo(-19, -245);
    ctx.quadraticCurveTo(0, -236, 19, -245);
    ctx.lineTo(38, -240);
    ctx.quadraticCurveTo(62, -234, 63, -206);
    ctx.bezierCurveTo(66, -170, 61, -110, 58, -40);
    ctx.closePath();
  }

  drawTorso(ctx) {
    const g = this.g, L = this.look;
    ctx.save();
    ctx.translate(0, g.lift);
    ctx.translate(0, -50); ctx.rotate(g.lean); ctx.translate(0, 50);
    this.torsoPath(ctx);
    ctx.save();
    ctx.clip();
    const base = L.body;
    let gr = ctx.createLinearGradient(-66, 0, 66, 0);
    gr.addColorStop(0, shade(base, 0.1));
    gr.addColorStop(0.45, shade(base, 0.02));
    gr.addColorStop(1, shade(base, -0.22));
    ctx.fillStyle = gr;
    ctx.fillRect(-80, -260, 160, 240);
    // 柄
    if (L.belly) {
      const bg = ctx.createRadialGradient(-4, -150, 5, 0, -140, 60);
      bg.addColorStop(0, shade(L.belly, 0.05));
      bg.addColorStop(1, shade(L.belly, -0.06));
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.ellipse(0, -140, 30, 70, 0, 0, TAU); ctx.fill();
    }
    if (L.stripe) {
      ctx.strokeStyle = shade(L.stripe, 0, 0.75);
      ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const y = -200 + i * 38;
        ctx.beginPath(); ctx.moveTo(-70, y); ctx.quadraticCurveTo(-48, y + 8, -36, y + 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(70, y); ctx.quadraticCurveTo(48, y + 8, 36, y + 2); ctx.stroke();
      }
    }
    if (L.patches) {
      ctx.fillStyle = L.patches[0];
      ctx.beginPath(); ctx.ellipse(-36, -190, 36, 30, 0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(44, -100, 30, 40, -0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = L.patches[1];
      ctx.beginPath(); ctx.ellipse(40, -205, 26, 20, 0.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-40, -80, 24, 22, 0.6, 0, TAU); ctx.fill();
    }
    // 布のしわと陰影
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, -70); ctx.quadraticCurveTo(-20, -60, -8, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, -90); ctx.quadraticCurveTo(26, -78, 16, -96); ctx.stroke();
    const sh = ctx.createLinearGradient(0, -250, 0, -40);
    sh.addColorStop(0, 'rgba(255,255,255,0.06)');
    sh.addColorStop(0.75, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = sh; ctx.fillRect(-80, -260, 160, 240);
    // 首元のかげ
    const ns = ctx.createRadialGradient(0, -245, 4, 0, -245, 50);
    ns.addColorStop(0, 'rgba(0,0,0,0.22)'); ns.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ns; ctx.fillRect(-60, -260, 120, 70);
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = grainPattern(ctx);
    ctx.fillRect(-80, -260, 160, 240);
    ctx.restore();
    // 首輪と鈴
    ctx.strokeStyle = shade(L.collar, -0.1); ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-21, -244); ctx.quadraticCurveTo(0, -233, 21, -244); ctx.stroke();
    ctx.strokeStyle = shade(L.collar, 0.3, 0.6); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-19, -246); ctx.quadraticCurveTo(0, -236, 19, -246); ctx.stroke();
    if (L.bow) drawBow(ctx, 22, -242, L.bow);
    ctx.save();
    ctx.translate(0, -238); ctx.rotate(clamp(this.bell.v, -0.8, 0.8));
    const bg = ctx.createRadialGradient(-3, 6, 1, 0, 9, 9);
    bg.addColorStop(0, '#fff6c4'); bg.addColorStop(0.4, '#f0c540'); bg.addColorStop(1, '#9a6d10');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(0, 9, 8, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(80,50,0,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(6, 10); ctx.moveTo(0, 10); ctx.lineTo(0, 16); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  drawLap(ctx) {
    const L = this.look;
    const pc = L.pants;
    ctx.save();
    // もも（あぐら）
    ctx.beginPath();
    ctx.moveTo(-118, -10);
    ctx.bezierCurveTo(-126, -44, -104, -76, -70, -78);
    ctx.bezierCurveTo(-40, -80, -16, -66, 0, -62);
    ctx.bezierCurveTo(16, -66, 40, -80, 70, -78);
    ctx.bezierCurveTo(104, -76, 126, -44, 118, -10);
    ctx.quadraticCurveTo(0, -2, -118, -10);
    ctx.closePath();
    let gr = ctx.createLinearGradient(0, -82, 0, -4);
    gr.addColorStop(0, shade(pc, 0.14)); gr.addColorStop(1, shade(pc, -0.25));
    ctx.fillStyle = gr; ctx.fill();
    // すね（交差）
    const shin = (x0, y0, x1, y1, front) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = shade(pc, -0.32); ctx.lineWidth = 42;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      const sg = ctx.createLinearGradient(0, Math.min(y0, y1) - 20, 0, Math.max(y0, y1) + 20);
      sg.addColorStop(0, shade(pc, front ? 0.2 : 0.06)); sg.addColorStop(1, shade(pc, front ? -0.12 : -0.22));
      ctx.strokeStyle = sg; ctx.lineWidth = 38;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(lerp(x0, x1, 0.3), lerp(y0, y1, 0.3) - 8); ctx.quadraticCurveTo(lerp(x0, x1, 0.4), lerp(y0, y1, 0.4) + 2, lerp(x0, x1, 0.5), lerp(y0, y1, 0.5) - 10); ctx.stroke();
    };
    shin(94, -40, -40, -24, false);
    this.drawShoe(ctx, -62, -22, 0.12, -1);
    shin(-94, -40, 40, -22, true);
    this.drawShoe(ctx, 62, -20, -0.1, 1);
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = grainPattern(ctx);
    ctx.beginPath(); ctx.ellipse(0, -40, 125, 45, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  /* うわばき（横向き）dir=1 で右向き */
  drawShoe(ctx, x, y, r, dir) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(r); ctx.scale(dir, 1);
    // くつ下
    ctx.fillStyle = '#f4f2ee';
    ctx.beginPath(); ctx.ellipse(-12, -12, 13, 8, 0, 0, TAU); ctx.fill();
    // 甲（白いキャンバス）
    const g = ctx.createLinearGradient(0, -16, 0, 10);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dcd8d1');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-28, 6);
    ctx.lineTo(-28, -6);
    ctx.quadraticCurveTo(-26, -12, -18, -10);
    ctx.quadraticCurveTo(-4, -8, 8, -12);
    ctx.quadraticCurveTo(26, -12, 30, 0);
    ctx.lineTo(30, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1; ctx.stroke();
    // つま先のゴム
    ctx.save(); ctx.clip();
    ctx.fillStyle = this.shoe;
    ctx.beginPath(); ctx.ellipse(28, 2, 16, 16, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(24, -6, 6, 2, -0.3, 0, TAU); ctx.fill();
    ctx.restore();
    // ゴムバンド
    ctx.fillStyle = this.shoe;
    ctx.beginPath(); rrect(ctx, -6, -11, 9, 17, 2); ctx.fill();
    // 底
    ctx.fillStyle = shade(this.shoe, -0.2);
    ctx.beginPath(); rrect(ctx, -30, 5, 62, 6, 3); ctx.fill();
    ctx.restore();
  }

  drawUpperArm(ctx, side) {
    const a = this.g['arm' + side];
    const L = this.look;
    const col = L.body;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = shade(col, -0.28);
    ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(a.ex, a.ey); ctx.stroke();
    const ug = ctx.createLinearGradient(a.sx - 15, 0, a.sx + 15, 0);
    ug.addColorStop(0, shade(col, side === 'L' ? 0.08 : -0.1)); ug.addColorStop(1, shade(col, side === 'L' ? -0.04 : -0.2));
    ctx.strokeStyle = ug;
    ctx.lineWidth = 27;
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(a.ex, a.ey); ctx.stroke();
    if (L.stripe) {
      const ua = Math.atan2(a.ey - a.sy, a.ex - a.sx);
      ctx.strokeStyle = shade(L.stripe, 0, 0.55); ctx.lineWidth = 6; ctx.lineCap = 'butt';
      for (const u of [0.45, 0.75]) {
        const mx = lerp(a.sx, a.ex, u), my = lerp(a.sy, a.ey, u);
        ctx.beginPath();
        ctx.moveTo(mx - Math.sin(ua) * 12, my + Math.cos(ua) * 12);
        ctx.quadraticCurveTo(mx + Math.cos(ua) * 3, my + Math.sin(ua) * 3, mx + Math.sin(ua) * 12, my - Math.cos(ua) * 12);
        ctx.stroke();
      }
      ctx.lineCap = 'round';
    }
    if (L.patches && side === 'L') {
      ctx.strokeStyle = L.patches[1]; ctx.lineWidth = 20;
      ctx.beginPath(); ctx.moveTo(lerp(a.sx, a.ex, 0.35), lerp(a.sy, a.ey, 0.35)); ctx.lineTo(lerp(a.sx, a.ex, 0.75), lerp(a.sy, a.ey, 0.75)); ctx.stroke();
    }
  }

  drawArm(ctx, side) {
    const a = this.g['arm' + side];
    const L = this.look, h = this.hands[side];
    const sgn = side === 'L' ? -1 : 1;
    const fa = Math.atan2(a.hy - a.ey, a.hx - a.ex);
    const wx = a.hx - Math.cos(fa) * 12, wy = a.hy - Math.sin(fa) * 12;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const col = L.body;
    // 前腕（袖）
    ctx.strokeStyle = shade(col, -0.28);
    ctx.lineWidth = 27;
    ctx.beginPath(); ctx.moveTo(a.ex, a.ey); ctx.lineTo(wx, wy); ctx.stroke();
    ctx.strokeStyle = shade(col, -0.05);
    ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(a.ex, a.ey); ctx.lineTo(wx, wy); ctx.stroke();
    ctx.strokeStyle = shade(col, 0.2, 0.35);
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(a.ex - 4, a.ey - 4); ctx.lineTo(wx - 3, wy - 4); ctx.stroke();
    if (L.stripe) {
      ctx.strokeStyle = shade(L.stripe, 0, 0.55); ctx.lineWidth = 6; ctx.lineCap = 'butt';
      for (const u of [0.4, 0.72]) {
        const mx = lerp(a.ex, wx, u), my = lerp(a.ey, wy, u);
        ctx.beginPath();
        ctx.moveTo(mx - Math.sin(fa) * 11, my + Math.cos(fa) * 11);
        ctx.quadraticCurveTo(mx + Math.cos(fa) * 3, my + Math.sin(fa) * 3, mx + Math.sin(fa) * 11, my - Math.cos(fa) * 11);
        ctx.stroke();
      }
      ctx.lineCap = 'round';
    }
    if (L.patches && side === 'R') {
      ctx.strokeStyle = L.patches[0]; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(lerp(a.ex, wx, 0.15), lerp(a.ey, wy, 0.15)); ctx.lineTo(lerp(a.ex, wx, 0.55), lerp(a.ey, wy, 0.55)); ctx.stroke();
    }
    // 袖口
    ctx.strokeStyle = shade(col, -0.16); ctx.lineWidth = 24; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(wx - Math.cos(fa) * 4, wy - Math.sin(fa) * 4); ctx.lineTo(wx + Math.cos(fa) * 1, wy + Math.sin(fa) * 1); ctx.stroke();
    ctx.lineCap = 'round';
    this.drawHand(ctx, a.hx, a.hy, fa, h.curl, sgn);
  }

  drawHand(ctx, x, y, ang, curl, sgn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const sk = this.skin;
    const g = ctx.createRadialGradient(-2, -4, 2, 2, 0, 20);
    g.addColorStop(0, shade(sk, 0.1)); g.addColorStop(0.7, sk); g.addColorStop(1, shade(sk, -0.22));
    ctx.fillStyle = g;
    ctx.strokeStyle = shade(sk, -0.35, 0.6); ctx.lineWidth = 1.4;
    if (curl > 0.55) {
      // ねこの手（にぎりこぶし）
      ctx.beginPath(); rrect(ctx, -12, -13, 27, 26, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = shade(sk, -0.3, 0.7); ctx.lineWidth = 1.6;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.arc(13, i * 7.5, 4.2, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      }
      // 親指
      ctx.fillStyle = shade(sk, -0.04);
      ctx.beginPath(); ctx.ellipse(2, -sgn * 9, 8, 5, 0.3 * sgn, 0, TAU); ctx.fill();
      ctx.strokeStyle = shade(sk, -0.35, 0.5); ctx.stroke();
    } else {
      // ひらいた手
      ctx.beginPath(); ctx.ellipse(6, 0, 15, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(18, 0, 8, 11, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = shade(sk, -0.3, 0.55); ctx.lineWidth = 1.3;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(18, i * 5); ctx.lineTo(25, i * 5.5); ctx.stroke(); }
      ctx.fillStyle = shade(sk, -0.02);
      ctx.beginPath(); ctx.ellipse(6, sgn * 12, 9, 5, -0.6 * sgn, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  /* カチューシャ（頭座標で描く。頭の中心が原点） */
  drawBandShape(ctx) {
    const L = this.look;
    // バンド
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e1c22'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(0, -18, 84, 74, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -20, 82, 72, 0, Math.PI * 1.2, Math.PI * 1.5); ctx.stroke();
    for (const side of [-1, 1]) {
      const ang = side < 0 ? Math.PI * 1.3 : Math.PI * 1.7;
      const px = Math.cos(ang) * 84, py = -18 + Math.sin(ang) * 74;
      const spring = side < 0 ? this.earL.v : this.earR.v;
      ctx.save();
      ctx.translate(px, py + 4);
      ctx.rotate(side * 0.42 + spring * 0.06);
      drawCatEar(ctx, side < 0 ? L.ear : L.ear2, L.earIn, L.stripe, side);
      ctx.restore();
    }
  }
  drawBandAt(ctx, u) {
    const f = this.bandFrame(u);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.r);
    ctx.scale(f.sc, f.sc * f.sy);
    this.drawBandShape(ctx);
    ctx.restore();
  }

  facePath(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -86);
    ctx.bezierCurveTo(46, -86, 80, -56, 80, -8);
    ctx.bezierCurveTo(80, 34, 70, 66, 34, 78);
    ctx.bezierCurveTo(20, 83, -20, 83, -34, 78);
    ctx.bezierCurveTo(-70, 66, -80, 34, -80, -8);
    ctx.bezierCurveTo(-80, -56, -46, -86, 0, -86);
    ctx.closePath();
  }

  drawHead(ctx) {
    const g = this.g, P = this.p;
    ctx.save();
    ctx.translate(g.hx, g.hy);
    ctx.rotate(g.tilt);
    const yaw = P.yaw;
    this.drawHairBack(ctx);
    // 耳
    for (const side of [-1, 1]) {
      const ex = side * (78 - side * yaw * 3), ey = 12;
      const eg = ctx.createRadialGradient(ex, ey, 2, ex, ey, 20);
      eg.addColorStop(0, shade(this.skin, -0.12)); eg.addColorStop(1, shade(this.skin, -0.02));
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.ellipse(ex, ey, 13, 19, side * 0.12, 0, TAU); ctx.fill();
      ctx.strokeStyle = shade(this.skin, -0.3, 0.6); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ex + side * 1, ey + 1, 8, side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, side < 0 ? Math.PI * 1.5 : Math.PI * 0.5); ctx.stroke();
    }
    // 顔
    this.facePath(ctx);
    ctx.fillStyle = this.skin;
    ctx.fill();
    ctx.save();
    ctx.clip();
    let gr = ctx.createRadialGradient(-26 + yaw * 10, -30, 8, -10 + yaw * 10, -6, 118);
    gr.addColorStop(0, 'rgba(255,246,238,0.42)');
    gr.addColorStop(0.5, 'rgba(255,240,230,0)');
    gr.addColorStop(0.85, shade(this.skin, -0.22, 0.35));
    gr.addColorStop(1, shade(this.skin, -0.35, 0.65));
    ctx.fillStyle = gr;
    ctx.fillRect(-90, -95, 180, 185);
    // あご下の影
    const cg = ctx.createLinearGradient(0, 50, 0, 84);
    cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(1, 'rgba(120,50,40,0.18)');
    ctx.fillStyle = cg; ctx.fillRect(-90, 50, 180, 40);
    // ほっぺ
    const fx = yaw * 8;
    for (const side of [-1, 1]) {
      const bx = side * 46 + fx, by = 31;
      const bg = ctx.createRadialGradient(bx, by, 2, bx, by, 27);
      bg.addColorStop(0, 'rgba(255,110,110,' + (0.32 * P.blush + 0.08) + ')');
      bg.addColorStop(1, 'rgba(255,110,110,0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, 27, 0, TAU); ctx.fill();
    }
    ctx.restore();
    // 目・まゆ・鼻・口
    this.drawEyes(ctx, fx);
    this.drawBrows(ctx, fx);
    this.drawNose(ctx, fx);
    this.drawMouth(ctx, fx);
    // 落書き（顔に描いた線）
    ctx.save();
    ctx.translate(fx, 0);
    this.drawPaint(ctx);
    ctx.restore();
    this.drawHairFront(ctx);
    if (this.band >= 0.999) this.drawBandShape(ctx);
    ctx.restore();
  }

  drawEyes(ctx, fx) {
    const P = this.p;
    let bl = 1;
    if (this.blinkA < this.blinkDur) bl = 1 - Math.sin((this.blinkA / this.blinkDur) * Math.PI);
    const open = clamp(P.eye * bl, 0, 1);
    const smile = P.eyeSmile;
    for (const side of [-1, 1]) {
      const cx = side * 31 + fx * 0.9, cy = 6;
      if (smile > 0.58 || open < 0.1) {
        ctx.strokeStyle = '#2a1712'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
        ctx.beginPath();
        if (smile > 0.58) ctx.arc(cx, cy + 8, 12, Math.PI * 1.18, Math.PI * 1.82);
        else ctx.arc(cx, cy - 7, 13, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
        continue;
      }
      const hw = 15.5;
      const hU = 13.5 * open;
      const hL = 11.5 * (1 - smile * 0.45);
      const upY = lerp(cy + hL * 1.6, cy - 2 * hU - 1, open);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy + 1);
      ctx.quadraticCurveTo(cx, upY, cx + hw, cy + 1);
      ctx.quadraticCurveTo(cx, cy + 2 * hL, cx - hw, cy + 1);
      ctx.closePath();
      ctx.fillStyle = '#fbf7f4';
      ctx.fill();
      ctx.clip();
      // 白目の上のかげ
      const wg = ctx.createLinearGradient(0, cy - 14, 0, cy + 4);
      wg.addColorStop(0, 'rgba(120,80,70,0.35)'); wg.addColorStop(1, 'rgba(120,80,70,0)');
      ctx.fillStyle = wg; ctx.fillRect(cx - 18, cy - 16, 36, 22);
      // 黒目
      const ix = cx + P.gx * 4.5, iy = cy + 1 + P.gy * 3;
      const ig = ctx.createRadialGradient(ix, iy + 4, 1, ix, iy, 10.5);
      ig.addColorStop(0, shade(this.eye, 0.35));
      ig.addColorStop(0.6, this.eye);
      ig.addColorStop(1, shade(this.eye, -0.5));
      ctx.fillStyle = ig;
      ctx.beginPath(); ctx.arc(ix, iy, 10.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#120a06';
      ctx.beginPath(); ctx.arc(ix, iy, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath(); ctx.arc(ix - 3.6, iy - 4.2, 3.3, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(ix + 3.6, iy + 3.6, 1.5, 0, TAU); ctx.fill();
      ctx.restore();
      // まつげの線
      ctx.strokeStyle = '#24130d'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - hw - 1, cy + 2);
      ctx.quadraticCurveTo(cx, upY - 0.5, cx + hw + 1, cy + 2);
      ctx.stroke();
      if (this.girl) {
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + side * (hw - 1), cy - 1);
        ctx.lineTo(cx + side * (hw + 4), cy - 4.5);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(90,50,40,0.25)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - hw + 3, cy + 3); ctx.quadraticCurveTo(cx, cy + 2 * hL + 0.5, cx + hw - 3, cy + 3); ctx.stroke();
    }
  }
  drawBrows(ctx, fx) {
    const P = this.p;
    ctx.strokeStyle = shade(this.hair, 0.12, 0.8); ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const cx = side * 31 + fx * 0.85;
      const y = -21 - P.brow * 6;
      ctx.beginPath();
      ctx.moveTo(cx - side * 11, y + 2);
      ctx.quadraticCurveTo(cx, y - 4, cx + side * 12, y + 1.5);
      ctx.stroke();
    }
  }
  drawNose(ctx, fx) {
    const nx = fx * 1.3;
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(nx - 1.5, 20, 3.2, 2.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = shade(this.skin, -0.38, 0.55); ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(nx - 5, 27); ctx.quadraticCurveTo(nx, 30.5, nx + 5, 27); ctx.stroke();
    ctx.strokeStyle = shade(this.skin, -0.3, 0.25); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(nx - 5 - fx * 0.2, 6); ctx.quadraticCurveTo(nx - 7, 18, nx - 6, 24); ctx.stroke();
  }
  drawMouth(ctx, fx) {
    const P = this.p;
    const mx = fx * 1.1, cy = 47;
    const o = P.mOpen, w = P.mWide, s = P.mSmile;
    const hw = 8 + w * 7 + s * 3;
    const cornerY = cy - s * 3;
    if (o < 0.06) {
      ctx.strokeStyle = '#8a3a3a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx - hw, cornerY);
      ctx.quadraticCurveTo(mx, cy + 3 + s * 6, mx + hw, cornerY);
      ctx.stroke();
      return;
    }
    const top = cy - 2 - o * 2;
    const bot = cy + 4 + o * 22 + s * 3;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mx - hw, cornerY);
    ctx.quadraticCurveTo(mx, top, mx + hw, cornerY);
    ctx.quadraticCurveTo(mx + hw * 0.7, bot, mx, bot);
    ctx.quadraticCurveTo(mx - hw * 0.7, bot, mx - hw, cornerY);
    ctx.closePath();
    ctx.fillStyle = '#5b2025';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#e46b77';
    ctx.beginPath(); ctx.ellipse(mx, bot - 2 + P.tongue * 6, hw * 0.75, 7 + o * 4 + P.tongue * 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(mx - hw * 0.55, top - 2, hw * 1.1, 3 + o * 2.2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(150,60,60,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx - hw, cornerY);
    ctx.quadraticCurveTo(mx, top, mx + hw, cornerY);
    ctx.stroke();
  }

  /* 顔の落書き（クレヨン） */
  drawPaint(ctx) {
    for (const w of this.whiskers) {
      let pts;
      if (w.t < 1) {
        const e = easeOutBack(w.t, 1.2);
        pts = w.from.map((p, i) => [lerp(p[0], w.to[i][0], e), lerp(p[1], w.to[i][1], e)]);
      } else pts = w.to;
      if (w.reveal < 1) pts = pts.slice(0, Math.max(2, Math.ceil(pts.length * w.reveal)));
      crayonLine(ctx, pts, w.w);
    }
    if (this.raw && this.raw.length > 1) crayonLine(ctx, this.raw, 3.8);
    if (this.nose > 0) {
      const n = this.nose;
      ctx.save();
      ctx.translate(0, 23);
      ctx.scale(n, n);
      ctx.fillStyle = 'rgba(32,22,24,0.9)';
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.quadraticCurveTo(0, -8, 9, -4);
      ctx.quadraticCurveTo(7, 2, 0, 6);
      ctx.quadraticCurveTo(-7, 2, -9, -4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(-3, -3, 3, 1.4, -0.2, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- 髪 ---------- */
  hairFill(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, shade(this.hair, 0.2));
    g.addColorStop(0.5, this.hair);
    g.addColorStop(1, shade(this.hair, -0.3));
    return g;
  }
  hairSheen(ctx) {
    ctx.strokeStyle = shade(this.hair, 0.55, 0.32);
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, -26, 66, 58, 0, Math.PI * 1.18, Math.PI * 1.62); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -26, 70, 62, 0, Math.PI * 1.66, Math.PI * 1.8); ctx.stroke();
  }
  strands(ctx, list) {
    ctx.strokeStyle = shade(this.hair, -0.4, 0.35); ctx.lineWidth = 1.3;
    for (const s of list) {
      ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.quadraticCurveTo(s[2], s[3], s[4], s[5]); ctx.stroke();
    }
  }

  drawHairBack(ctx) {
    const st = this.style;
    ctx.save();
    if (st === 'bob') {
      ctx.beginPath();
      ctx.moveTo(-92, 60);
      ctx.lineTo(-95, 0);
      ctx.bezierCurveTo(-98, -64, -56, -100, 0, -100);
      ctx.bezierCurveTo(56, -100, 98, -64, 95, 0);
      ctx.lineTo(92, 60);
      ctx.quadraticCurveTo(0, 72, -92, 60);
      ctx.fillStyle = this.hairFill(ctx, -60, -100, 60, 60);
      ctx.fill();
    } else if (st === 'curly') {
      ctx.fillStyle = this.hairFill(ctx, -60, -110, 60, 10);
      const r = rng(77);
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * (0.92 + (i / 15) * 1.16);
        const rr = 80 + r() * 8;
        ctx.beginPath(); ctx.arc(Math.cos(a) * rr, -18 + Math.sin(a) * rr * 0.95, 22 + r() * 6, 0, TAU); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(0, -30, 84, 70, 0, 0, TAU); ctx.fill();
    } else {
      // 共通：頭の丸み（耳の上まで）
      ctx.beginPath();
      ctx.rect(-120, -130, 240, st === 'short' ? 122 : 136);
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(0, -22, st === 'short' ? 85 : 87, 76, 0, 0, TAU);
      ctx.fillStyle = this.hairFill(ctx, -60, -100, 60, 20);
      ctx.fill();
    }
    ctx.restore();
  }

  drawHairFront(ctx) {
    const st = this.style;
    ctx.save();
    if (st === 'twintails') {
      ctx.beginPath();
      ctx.moveTo(-81, -2);
      ctx.bezierCurveTo(-86, -70, -48, -98, 0, -98);
      ctx.bezierCurveTo(48, -98, 86, -70, 81, -2);
      ctx.quadraticCurveTo(76, -24, 70, -32);
      const pts = [[60, -26], [50, -38], [38, -27], [26, -40], [14, -30], [3, -42], [-8, -31], [-20, -42], [-32, -28], [-44, -40], [-56, -27], [-66, -36], [-76, -16]];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[i - 1] || [70, -32];
        ctx.quadraticCurveTo((p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 6, p[0], p[1]);
      }
      ctx.lineTo(-81, -2);
      ctx.closePath();
      ctx.fillStyle = this.hairFill(ctx, -60, -100, 60, -20);
      ctx.fill();
      ctx.save(); ctx.clip(); this.hairSheen(ctx); ctx.restore();
      this.strands(ctx, [[0, -96, 20, -70, 26, -40], [0, -96, -16, -70, -20, -42], [-30, -90, -50, -60, -56, -27], [30, -90, 48, -60, 50, -38]]);
    } else if (st === 'short') {
      ctx.beginPath();
      ctx.moveTo(-80, -6);
      ctx.bezierCurveTo(-86, -72, -46, -98, 0, -98);
      ctx.bezierCurveTo(46, -98, 86, -72, 80, -6);
      const pts = [[74, -30], [64, -44], [56, -40], [46, -54], [36, -46], [24, -58], [12, -48], [0, -60], [-12, -48], [-24, -58], [-36, -46], [-48, -54], [-58, -40], [-68, -44], [-76, -26]];
      for (const p of pts) ctx.lineTo(p[0], p[1]);
      ctx.lineTo(-80, -6);
      ctx.closePath();
      ctx.fillStyle = this.hairFill(ctx, -60, -100, 60, -20);
      ctx.fill();
      ctx.save(); ctx.clip(); this.hairSheen(ctx); ctx.restore();
      this.strands(ctx, [[0, -94, 6, -76, 0, -60], [-30, -88, -30, -70, -24, -58], [30, -88, 32, -70, 24, -58]]);
    } else if (st === 'bob') {
      // そろった前髪
      ctx.beginPath();
      ctx.moveTo(-84, 0);
      ctx.bezierCurveTo(-90, -70, -48, -100, 0, -100);
      ctx.bezierCurveTo(48, -100, 90, -70, 84, 0);
      ctx.quadraticCurveTo(78, -20, 72, -26);
      ctx.quadraticCurveTo(0, -18, -72, -26);
      ctx.quadraticCurveTo(-78, -20, -84, 0);
      ctx.closePath();
      ctx.fillStyle = this.hairFill(ctx, -60, -100, 60, -20);
      ctx.fill();
      ctx.save(); ctx.clip(); this.hairSheen(ctx);
      ctx.strokeStyle = shade(this.hair, -0.35, 0.35); ctx.lineWidth = 1.2;
      for (let x = -64; x <= 64; x += 9) { ctx.beginPath(); ctx.moveTo(x * 0.6, -92); ctx.quadraticCurveTo(x * 0.9, -50, x, -22); ctx.stroke(); }
      ctx.restore();
      // 横の髪（耳をかくす）
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 70, -30);
        ctx.quadraticCurveTo(side * 98, -10, side * 96, 58);
        ctx.quadraticCurveTo(side * 86, 64, side * 74, 60);
        ctx.quadraticCurveTo(side * 80, 10, side * 70, -30);
        ctx.closePath();
        ctx.fillStyle = this.hairFill(ctx, side * 70, -30, side * 96, 60);
        ctx.fill();
        ctx.strokeStyle = shade(this.hair, -0.4, 0.35); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(side * 80, -10); ctx.quadraticCurveTo(side * 88, 20, side * 84, 56); ctx.stroke();
      }
      // 黄色いヘアピン
      ctx.save();
      ctx.translate(-50, -44); ctx.rotate(-0.5);
      ctx.fillStyle = this.tie; ctx.beginPath(); rrect(ctx, -14, -4, 28, 8, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-10, -3, 16, 2);
      ctx.restore();
    } else if (st === 'curly') {
      ctx.fillStyle = this.hairFill(ctx, -60, -110, 60, -30);
      const r = rng(99);
      const pts = [];
      for (let i = 0; i < 11; i++) {
        const x = -70 + i * 14;
        const y = -50 - Math.cos((x / 80) * Math.PI / 2) * 14 + r() * 5;
        pts.push([x, y, 13 + r() * 4]);
      }
      ctx.beginPath(); ctx.ellipse(0, -66, 78, 32, 0, Math.PI, 0); ctx.fill();
      for (const p of pts) { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); }
      ctx.fillStyle = shade(this.hair, 0.4, 0.28);
      for (const p of pts) { ctx.beginPath(); ctx.arc(p[0] - 3, p[1] - 4, p[2] * 0.45, 0, TAU); ctx.fill(); }
      const r2 = rng(5);
      for (let i = 0; i < 14; i++) {
        const a = Math.PI * (1.08 + (i / 13) * 0.84);
        const x = Math.cos(a) * 70, y = -26 + Math.sin(a) * 68;
        ctx.fillStyle = shade(this.hair, 0.35, 0.22);
        ctx.beginPath(); ctx.arc(x, y, 6 + r2() * 4, 0, TAU); ctx.fill();
      }
    } else if (st === 'ponytail') {
      // ななめに流した前髪
      ctx.beginPath();
      ctx.moveTo(-81, -4);
      ctx.bezierCurveTo(-86, -72, -46, -98, 0, -98);
      ctx.bezierCurveTo(46, -98, 86, -72, 81, -4);
      ctx.quadraticCurveTo(78, -28, 66, -40);
      ctx.quadraticCurveTo(30, -58, 0, -40);
      ctx.quadraticCurveTo(-30, -26, -56, -20);
      ctx.quadraticCurveTo(-72, -16, -81, -4);
      ctx.closePath();
      ctx.fillStyle = this.hairFill(ctx, -60, -100, 60, -20);
      ctx.fill();
      ctx.save(); ctx.clip(); this.hairSheen(ctx); ctx.restore();
      this.strands(ctx, [[20, -94, 10, -60, -20, -32], [40, -88, 30, -60, 0, -42], [-10, -96, -30, -60, -50, -22]]);
      // ヘアクリップ
      ctx.save();
      ctx.translate(48, -56); ctx.rotate(0.6);
      ctx.fillStyle = this.tie; ctx.beginPath(); rrect(ctx, -13, -5, 26, 10, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-9, -3.5, 14, 2.5);
      ctx.restore();
    }
    ctx.restore();
  }

  drawPigtails(ctx) {
    const sw = this.hairSw.v;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 74, -16);
      ctx.rotate(sw * 0.6 + side * 0.08);
      ctx.beginPath();
      ctx.moveTo(-side * 4, -10);
      ctx.bezierCurveTo(side * 34, -14, side * 44, 40, side * 30, 84);
      ctx.quadraticCurveTo(side * 22, 104, side * 12, 96);
      ctx.bezierCurveTo(side * 22, 60, side * 4, 30, -side * 8, 8);
      ctx.closePath();
      ctx.fillStyle = this.hairFill(ctx, 0, -10, side * 40, 100);
      ctx.fill();
      ctx.strokeStyle = shade(this.hair, -0.4, 0.4); ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(side * 6, 0); ctx.bezierCurveTo(side * 30, 10, side * 32, 50, side * 22, 88); ctx.stroke();
      ctx.strokeStyle = shade(this.hair, 0.45, 0.3); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(side * 14, 0); ctx.bezierCurveTo(side * 32, 16, side * 34, 40, side * 30, 60); ctx.stroke();
      // ヘアゴム（玉）
      for (const k of [0, 1]) {
        const bx = side * (2 + k * 10), by = -8 - k * 8;
        const bg = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, 9);
        bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.25, shade(this.tie, 0.2)); bg.addColorStop(1, shade(this.tie, -0.35));
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bx, by, 8, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }
  drawPonytail(ctx) {
    const sw = this.hairSw.v;
    ctx.save();
    ctx.translate(-56, -70);
    ctx.rotate(sw * 0.7 - 0.1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-46, 0, -64, 60, -56, 120);
    ctx.quadraticCurveTo(-52, 140, -40, 132);
    ctx.bezierCurveTo(-36, 80, -20, 40, 16, 14);
    ctx.closePath();
    ctx.fillStyle = this.hairFill(ctx, 0, 0, -50, 130);
    ctx.fill();
    ctx.strokeStyle = shade(this.hair, 0.4, 0.3); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14, 6); ctx.bezierCurveTo(-44, 20, -52, 60, -50, 100); ctx.stroke();
    const bg = ctx.createRadialGradient(-6, -2, 1, -2, 2, 12);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.3, shade(this.tie, 0.1)); bg.addColorStop(1, shade(this.tie, -0.35));
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(-2, 4, 12, 9, 0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

/* ---------- 共通の描画部品 ---------- */
function crayonLine(ctx, pts, w) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  };
  path();
  ctx.strokeStyle = 'rgba(35,24,26,0.22)'; ctx.lineWidth = w * 1.55; ctx.stroke();
  ctx.strokeStyle = 'rgba(30,20,22,0.86)'; ctx.lineWidth = w; ctx.stroke();
  // ろうのつや
  ctx.translate(-w * 0.12, -w * 0.22);
  path();
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = w * 0.26; ctx.stroke();
  ctx.restore();
}

function drawCatEar(ctx, col, inner, stripe, side) {
  // 外側
  const g = ctx.createLinearGradient(-20, 0, 24, -50);
  g.addColorStop(0, shade(col, -0.18));
  g.addColorStop(0.6, col);
  g.addColorStop(1, shade(col, 0.15));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-25, 6);
  ctx.quadraticCurveTo(-21, -28, -5, -50);
  ctx.quadraticCurveTo(0, -56, 5, -50);
  ctx.quadraticCurveTo(21, -28, 25, 6);
  ctx.quadraticCurveTo(0, 12, -25, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(col, -0.35, 0.6); ctx.lineWidth = 1.5; ctx.stroke();
  // 内側（ピンクのフェルト）
  const ig = ctx.createLinearGradient(0, 4, 0, -40);
  ig.addColorStop(0, shade(inner, -0.15)); ig.addColorStop(1, shade(inner, 0.12));
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.quadraticCurveTo(-12, -22, -2, -38);
  ctx.quadraticCurveTo(0, -41, 2, -38);
  ctx.quadraticCurveTo(12, -22, 14, 2);
  ctx.quadraticCurveTo(0, 6, -14, 2);
  ctx.fill();
  // 毛
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 4, 2); ctx.quadraticCurveTo(i * 5, -10, i * 3 + 1, -18 - Math.abs(i) * -2); ctx.stroke();
  }
  if (stripe) {
    ctx.strokeStyle = shade(stripe, 0, 0.8); ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(side * 18, -14); ctx.lineTo(side * 24, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 14, -26); ctx.lineTo(side * 20, -26); ctx.stroke();
  }
}

function drawBow(ctx, x, y, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -14, -18, 0); ctx.quadraticCurveTo(-16, 12, 0, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(16, -14, 18, 0); ctx.quadraticCurveTo(16, 12, 0, 0); ctx.fill();
  ctx.fillStyle = shade(col, -0.2);
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawGlint(ctx, x, y, s, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = clamp(a, 0, 1);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.6);
  g.addColorStop(0, 'rgba(255,250,220,0.9)'); g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, s * 1.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fffbe8';
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.8); ctx.quadraticCurveTo(0, 0, s * 1.8, 0); ctx.quadraticCurveTo(0, 0, 0, s * 1.8);
  ctx.quadraticCurveTo(0, 0, -s * 1.8, 0); ctx.quadraticCurveTo(0, 0, 0, -s * 1.8);
  ctx.fill();
  ctx.restore();
}
