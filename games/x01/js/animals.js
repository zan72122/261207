'use strict';
// 動物たち：毛並みの部品・表情・おなかの膨らみ・物理
(function (G) {
  const T = G.tex;
  const SPECIES = {};

  // ---- 種類ごとの形と色（単位：体の高さ=1） ----
  SPECIES.puppy = {
    size: 34, base: [200, 118, 58], cream: [246, 232, 210], fur: 0.032,
    thigh: [-0.17, 0.19, 0.21, 0.18], torso: [-0.05, 0.38, 0.26, 0.32], belly: [0.11, 0.28, 0.19],
    leg: { sh: [0.12, 0.5], paw: [0.21, 0.035], w: 0.09 }, foot: [0.08, 0.035, 0.12, 0.045],
    head: [0.13, 0.76, 0.235, 0.215], muzzle: [0.31, 0.695, 0.125, 0.088],
    nose: [0.425, 0.728, 0.034], noseCol: [38, 28, 26],
    eyeN: [0.155, 0.80, 0.034], eyeF: [0.295, 0.808, 0.026],
    ears: { kind: 'tri', near: [0.02, 0.955, 0.17, 0.2, 0.28], far: [0.22, 0.975, 0.15, 0.18, -0.12], inner: [232, 196, 176] },
    tail: { kind: 'curl', at: [-0.27, 0.52] },
    butt: [-0.3, 0.14], hw: 0.3,
    voice: { f: 96, flutter: 21 }, squeak: 820, whisk: false,
    marks: (part, nx, ny, c) => {
      if (part === 'torso' && nx > 0.15 && ny < 0.35) return G.mix(c, SPECIES.puppy.cream, G.smooth((nx - 0.15) * 3));
      if (part === 'head' && ny < -0.05 && nx > -0.25) return G.mix(c, SPECIES.puppy.cream, G.smooth((-ny - 0.05) * 4) * G.smooth((nx + 0.25) * 3));
      if (part === 'head' && ny > 0.3 && Math.abs(nx - 0.15) < 0.1 && ny < 0.42) return G.mix(c, SPECIES.puppy.cream, 0.6);
      if (part === 'leg' && ny < -0.45) return G.mix(c, SPECIES.puppy.cream, G.smooth((-ny - 0.45) * 4));
      if (part === 'thigh' && ny < -0.4) return G.mix(c, SPECIES.puppy.cream, 0.5);
      return c;
    },
  };
  SPECIES.kitten = {
    size: 27, base: [226, 150, 82], cream: [248, 240, 228], fur: 0.03,
    thigh: [-0.16, 0.18, 0.2, 0.17], torso: [-0.05, 0.37, 0.24, 0.31], belly: [0.1, 0.27, 0.18],
    leg: { sh: [0.11, 0.48], paw: [0.19, 0.03], w: 0.08 }, foot: [0.07, 0.03, 0.11, 0.04],
    head: [0.12, 0.76, 0.25, 0.225], muzzle: [0.27, 0.69, 0.085, 0.062],
    nose: [0.335, 0.718, 0.026], noseCol: [222, 128, 138],
    eyeN: [0.14, 0.80, 0.042], eyeF: [0.275, 0.808, 0.032], eyeCol: [120, 150, 70],
    ears: { kind: 'tri', near: [0.0, 0.97, 0.2, 0.22, 0.32], far: [0.23, 0.99, 0.17, 0.2, -0.18], inner: [240, 190, 186] },
    tail: { kind: 'long', at: [-0.37, 0.33] },
    butt: [-0.28, 0.13], hw: 0.28,
    voice: { f: 150, flutter: 28 }, squeak: 1150, whisk: true,
    marks: (part, nx, ny, c) => {
      const cr = SPECIES.kitten.cream;
      if ((part === 'torso') && nx > 0.2 && ny < 0.2) return G.mix(c, cr, G.smooth((nx - 0.2) * 3));
      if (part === 'head' && ny < -0.1 && nx > 0.0) return G.mix(c, cr, G.smooth((-ny - 0.1) * 4) * G.smooth(nx * 3));
      if (part === 'leg' && ny < -0.5) return G.mix(c, cr, 0.8);
      // しま
      let band = 0;
      if (part === 'torso' || part === 'thigh') band = Math.sin((nx * 2.4 - ny * 0.6) * 7.5);
      if (part === 'head' && ny > 0.25) band = Math.sin((nx * 4.0) * 6.0) * (ny > 0.35 ? 1 : 0.5);
      if (part === 'leg') band = Math.sin(ny * 11) * 0.8;
      if (part === 'tail') band = Math.sin(nx * 9);
      if (band > 0.45) return G.mix(c, [176, 96, 44], (band - 0.45) * 1.6);
      return c;
    },
  };
  SPECIES.rabbit = {
    size: 25, base: [242, 238, 232], cream: [252, 250, 246], fur: 0.034,
    thigh: [-0.15, 0.19, 0.27, 0.2], torso: [-0.07, 0.36, 0.3, 0.31], belly: [0.1, 0.26, 0.19],
    leg: { sh: [0.12, 0.42], paw: [0.2, 0.03], w: 0.075 }, foot: [0.09, 0.03, 0.17, 0.045],
    head: [0.15, 0.72, 0.22, 0.205], muzzle: [0.3, 0.665, 0.08, 0.07],
    nose: [0.37, 0.69, 0.022], noseCol: [226, 140, 150],
    eyeN: [0.17, 0.77, 0.04], eyeF: [0.3, 0.78, 0.03], eyeCol: [70, 40, 34],
    ears: { kind: 'long', near: [0.06, 0.88, 0.11, 0.44, 0.22], far: [0.17, 0.9, 0.1, 0.42, -0.04], inner: [242, 196, 196] },
    tail: { kind: 'puff', at: [-0.38, 0.18] },
    butt: [-0.32, 0.13], hw: 0.3,
    voice: { f: 196, flutter: 33 }, squeak: 1500, whisk: true,
    marks: (part, nx, ny, c) => {
      if (part === 'ear' && ny > 0.55) return G.mix(c, [170, 160, 156], G.smooth((ny - 0.55) * 4));
      return c;
    },
  };
  SPECIES.hamster = {
    size: 15, base: [222, 160, 92], cream: [250, 244, 234], fur: 0.04,
    thigh: [-0.16, 0.2, 0.26, 0.2], torso: [-0.04, 0.42, 0.38, 0.4], belly: [0.12, 0.27, 0.22],
    leg: { sh: [0.14, 0.4], paw: [0.22, 0.04], w: 0.07 }, foot: [0.12, 0.03, 0.11, 0.04],
    head: [0.16, 0.68, 0.27, 0.25], muzzle: [0.34, 0.6, 0.1, 0.085],
    nose: [0.425, 0.63, 0.026], noseCol: [226, 136, 146],
    eyeN: [0.2, 0.74, 0.042], eyeF: [0.34, 0.75, 0.03],
    ears: { kind: 'round', near: [0.03, 0.88, 0.1, 0.09, 0.3], far: [0.22, 0.91, 0.09, 0.08, -0.2], inner: [236, 170, 166] },
    tail: { kind: 'none' },
    butt: [-0.34, 0.15], hw: 0.34,
    voice: { f: 300, flutter: 44 }, squeak: 2100, whisk: true, pinkFeet: true,
    marks: (part, nx, ny, c) => {
      const cr = SPECIES.hamster.cream;
      if (part === 'torso' && ny < -0.1) return G.mix(c, cr, G.smooth((-ny - 0.1) * 3));
      if (part === 'head' && ny < -0.15 && nx > -0.4) return G.mix(c, cr, G.smooth((-ny - 0.15) * 3.5));
      if (part === 'thigh' && ny < 0) return G.mix(c, cr, 0.6);
      return c;
    },
  };
  G.SPECIES = SPECIES;

  // ---- 部品の毛並みスプライトを作る ----
  function buildParts(sp, seed) {
    const ppu = Math.round(sp.size * 11);
    const parts = {};
    const mk = (name, w, h, path, colorFn, o) => {
      parts[name] = T.fur(Object.assign({ w, h, ppu, len: sp.fur, path, colorFn, seed: seed + Object.keys(parts).length * 17 }, o || {}));
    };
    const cf = (part, base, dark) => (nx, ny) => {
      let c = sp.marks(part, nx, ny, base);
      if (dark) c = [c[0] * dark, c[1] * dark, c[2] * dark];
      return c;
    };
    mk('thigh', sp.thigh[2] * 2, sp.thigh[3] * 2, T.ell(sp.thigh[2], sp.thigh[3]), cf('thigh', sp.base));
    mk('torso', sp.torso[2] * 2, sp.torso[3] * 2, T.ell(sp.torso[2], sp.torso[3]), cf('torso', sp.base));
    mk('belly', sp.belly[2] * 2, sp.belly[2] * 2, T.ell(sp.belly[2], sp.belly[2]), () => sp.cream, { density: 6 });
    mk('head', sp.head[2] * 2, sp.head[3] * 2, T.ell(sp.head[2], sp.head[3]), cf('head', sp.base));
    mk('muzzle', sp.muzzle[2] * 2, sp.muzzle[3] * 2, T.ell(sp.muzzle[2], sp.muzzle[3]), () => sp.cream, { len: sp.fur * 0.6 });
    // 足（縦のカプセル）
    const lw = sp.leg.w, ll = 0.5;
    const capsule = (ctx) => { G.rrect(ctx, -lw / 2, -ll / 2, lw, ll, lw / 2); };
    mk('leg', lw, ll, capsule, cf('leg', sp.base), { flow: 0.9 });
    mk('legFar', lw, ll, capsule, cf('leg', sp.base, 0.78), { flow: 0.9 });
    const pawC = sp.pinkFeet ? [236, 178, 170] : (sp === SPECIES.puppy || sp === SPECIES.kitten ? sp.cream : sp.base);
    mk('paw', lw * 1.25, lw * 0.85, T.ell(lw * 0.62, lw * 0.42), () => pawC, { len: sp.fur * 0.5 });
    mk('foot', sp.foot[2] * 2, sp.foot[3] * 2, T.ell(sp.foot[2], sp.foot[3]), () => (sp.pinkFeet ? [236, 178, 170] : sp === SPECIES.rabbit ? sp.base : sp.cream), { len: sp.fur * 0.6 });
    // 耳
    const E = sp.ears;
    const earPath = (w, h) => (ctx) => {
      ctx.beginPath();
      if (E.kind === 'tri') {
        ctx.moveTo(-w / 2, h / 2);
        ctx.quadraticCurveTo(-w * 0.32, -h * 0.1, -w * 0.05, -h / 2);
        ctx.quadraticCurveTo(w * 0.2, -h * 0.15, w / 2, h / 2);
        ctx.closePath();
      } else if (E.kind === 'long') {
        ctx.moveTo(-w / 2, h / 2);
        ctx.bezierCurveTo(-w * 0.7, h * 0.1, -w * 0.5, -h / 2, 0, -h / 2);
        ctx.bezierCurveTo(w * 0.5, -h / 2, w * 0.7, h * 0.1, w / 2, h / 2);
        ctx.closePath();
      } else {
        ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      }
    };
    const earCol = (far) => (nx, ny) => {
      let c = sp.marks('ear', nx, ny, sp.base);
      const inner = Math.abs(nx) < 0.42 - (E.kind === 'tri' ? ny * 0.3 : 0) && ny < 0.7 && ny > -0.85;
      if (inner) c = G.mix(c, E.inner, E.kind === 'round' ? 0.5 : 0.75);
      return far ? [c[0] * 0.82, c[1] * 0.82, c[2] * 0.82] : c;
    };
    mk('earN', E.near[2], E.near[3], earPath(E.near[2], E.near[3]), earCol(false), { len: sp.fur * 0.6, flow: 0.2 });
    mk('earF', E.far[2], E.far[3], earPath(E.far[2], E.far[3]), earCol(true), { len: sp.fur * 0.6, flow: 0.2 });
    // しっぽ
    if (sp.tail.kind === 'curl') {
      mk('tail', 0.26, 0.24, (ctx) => {
        ctx.beginPath();
        ctx.arc(0, 0, 0.115, 0, Math.PI * 2);
        ctx.moveTo(0.05, 0); ctx.arc(0, 0, 0.05, 0, Math.PI * 2, true);
      }, (nx, ny) => (ny < -0.2 ? G.mix(sp.base, sp.cream, 0.6) : sp.base), { flow: 0.1 });
    } else if (sp.tail.kind === 'long') {
      // ゆるく曲がったしっぽ（根元＝右下、先＝上）
      mk('tail', 0.3, 0.52, (ctx) => {
        const P0 = [0.1, 0.22], P1 = [-0.16, 0.05], P2 = [0.0, -0.23];
        const N = 16, L = [], R = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N, u = 1 - t;
          const x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0];
          const y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
          const dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
          const dy = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
          const dl = Math.hypot(dx, dy) || 1;
          const hw = 0.042 - 0.012 * t;
          L.push([x - dy / dl * hw, y + dx / dl * hw]);
          R.push([x + dy / dl * hw, y - dx / dl * hw]);
        }
        ctx.beginPath();
        ctx.moveTo(L[0][0], L[0][1]);
        for (const p of L) ctx.lineTo(p[0], p[1]);
        const tip = L.length - 1;
        ctx.arc((L[tip][0] + R[tip][0]) / 2, (L[tip][1] + R[tip][1]) / 2, 0.03, 0, Math.PI * 2);
        for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
        ctx.closePath();
      }, (nx, ny) => { const band = Math.sin(ny * 9); return band > 0.5 ? G.mix(sp.base, [176, 96, 44], (band - 0.5) * 1.4) : sp.base; }, { flow: 0.0 });
    } else if (sp.tail.kind === 'puff') {
      mk('tail', 0.14, 0.13, T.ell(0.07, 0.065), () => [252, 252, 250], { len: sp.fur * 1.2 });
    }
    return parts;
  }

  // ---- 動物 ----
  class Animal {
    constructor(kind, x, idx) {
      this.kind = kind;
      this.sp = SPECIES[kind];
      this.idx = idx;
      this.parts = buildParts(this.sp, 100 + idx * 1000);
      this.x = x; this.y = 0; this.vx = 0; this.vy = 0;
      this.grounded = true;
      this.hw = this.sp.hw * this.sp.size;
      this.b = 0;           // 空気の量
      this.bv = 0; this.bvv = 0; // 見た目のおなか（ばね）
      this.sq = 0; this.sqv = 0; // つぶれ（ばね）
      this.tilt = 0; this.spin = 0;
      this.t = Math.random() * 10;
      this.blinkT = 1 + Math.random() * 3; this.blink = 0;
      this.happyT = 0; this.surpriseT = 0; this.bumpT = 0; this.giggleT = 0;
      this.deflateT = 0; this.deflateDur = 0.3;
      this.thrustT = 0; this.tax = 0; this.tay = 0;
      this.linked = false; this.ballistic = false;
      this.hopCool = 0.5 + Math.random();
      this.earFlap = 0; this.earFlapV = 0;
      this.tailWag = 0;
      this.look = 0; this.lookT = 2 + Math.random() * 4; this.lookTarget = 0;
      this.ready = 0; // みんなそろった合図
      this.puffEmit = 0;
      this.landedOn = null;
      this.lastVy = 0;
    }

    get S() { return this.sp.size; }

    // 体の各点（単位）→ ワールド（cm）
    localToWorld(ux, uy) {
      const s = this.sp.size;
      const c = Math.cos(this.tilt), sn = Math.sin(this.tilt);
      const lx = ux * s * (1 + this.sq * 0.6), ly = uy * s * (1 - this.sq);
      return [this.x + lx * c - ly * sn, this.y + lx * sn + ly * c];
    }
    bellyCenter() {
      const g = this.geom();
      return this.localToWorld(g.bx, g.by);
    }
    buttPos() { const g = this.geom(); return this.localToWorld(this.sp.butt[0] - this.bv * 0.05, this.sp.butt[1] + g.lift); }

    geom() {
      const sp = this.sp;
      const bv = G.clamp(this.bv, -0.25, 1.35);
      const breath = Math.sin(this.t * (this.grounded ? 2.4 : 6)) * 0.012;
      const r = sp.belly[2] * (1 + 1.15 * bv) * (1 + breath);
      const bx = sp.belly[0] + 0.1 * Math.max(0, bv);
      const by0 = sp.belly[1];
      const lift = Math.max(0, r + 0.012 - by0);
      return { r, bx, by: by0 + lift, lift, bv };
    }

    // 物理（1ステップ）
    step(dt, W) {
      if (this.linked) return;
      if (this.thrustT > 0) {
        const h = Math.min(dt, this.thrustT);
        this.vx += this.tax * h; this.vy += this.tay * h;
        this.thrustT -= h;
        this.grounded = false;
      }
      if (!this.grounded) {
        this.vy -= W.GRAV * dt;
        if (!this.ballistic) this.vx *= Math.exp(-0.3 * dt);
      }
      const hw = this.hw;
      let nx = this.x + this.vx * dt;
      if (Math.abs(this.vx) > 0.5 && !this.noSide) {
        const dir = Math.sign(this.vx);
        const front = nx + dir * hw * 0.75;
        const hf = W.surfaceAt(front);
        if (hf > this.y + 7) {
          // 横からぶつかった → やわらかく跳ね返る
          const ob = W.obstacleAt(front);
          if (ob) W.poke(ob, front, Math.abs(this.vx) * 0.04);
          if (Math.abs(this.vx) > 60) { this.bumpT = 0.7; this.spin = -dir * 0.6; G.audio && G.audio.bump(Math.min(1, Math.abs(this.vx) / 300)); }
          this.vx = -this.vx * 0.25;
          nx = this.x;
        }
      }
      this.x = nx;
      const sup = this.supportAt(W);
      if (this.grounded) {
        this.vx *= Math.exp(-10 * dt);
        if (sup < this.y - 2.5) this.grounded = false;
        else this.y = sup;
      } else {
        this.lastVy = this.vy;
        this.y += this.vy * dt;
        if (this.y <= sup && this.vy <= 0) {
          const imp = -this.vy;
          this.y = sup;
          const ob = W.obstacleAt(this.x);
          const rest = ob ? ob.bounce : 0;
          this.landedOn = ob;
          if (ob) W.poke(ob, this.x, imp * 0.03 * ob.soft);
          this.sqv -= Math.min(4.5, imp / 90);
          if (rest > 0.3 && imp > 140) {
            this.vy = imp * rest;
            this.vx *= 0.85;
            this.happyT = 1.2;
            G.audio && G.audio.boing(Math.min(1, imp / 500));
          } else {
            this.vy = 0; this.grounded = true; this.ballistic = false; this.noSide = false;
            this.spin = 0;
            if (imp > 120) { this.giggleT = 0.9; this.happyT = Math.max(this.happyT, 1.0); }
          }
          if (imp > 60) {
            W.dust(this.x, sup, Math.min(1, imp / 500), this.sp.size);
            G.audio && G.audio.land(Math.min(1, imp / 600), this.sp.size, ob);
          }
        }
      }
    }
    supportAt(W) {
      const hw = this.hw * 0.32;
      return Math.max(W.surfaceAt(this.x - hw), W.surfaceAt(this.x), W.surfaceAt(this.x + hw));
    }

    // 見た目の更新
    anim(dt) {
      this.t += dt;
      // おなかのばね
      this.bvv += ((this.b - this.bv) * 160 - this.bvv * 11) * dt;
      this.bv += this.bvv * dt;
      // つぶれのばね
      this.sqv += (-this.sq * 260 - this.sqv * 13) * dt;
      this.sq += this.sqv * dt;
      this.sq = G.clamp(this.sq, -0.25, 0.35);
      // 空中の傾き
      let tt = 0;
      if (!this.grounded && !this.linked) tt = G.clamp(Math.atan2(this.vy, Math.max(80, Math.abs(this.vx))) * 0.45, -0.5, 0.5);
      if (this.linked) tt = G.clamp(this.vy / 900, -0.35, 0.35);
      this.spin *= Math.exp(-4 * dt);
      this.tilt = G.damp(this.tilt, tt + this.spin, 8, dt);
      // まばたき
      this.blinkT -= dt;
      if (this.blinkT < 0) { this.blink = 0.14; this.blinkT = 1.8 + Math.random() * 3.5; }
      if (this.blink > 0) this.blink -= dt;
      this.happyT = Math.max(0, this.happyT - dt);
      this.surpriseT = Math.max(0, this.surpriseT - dt);
      this.bumpT = Math.max(0, this.bumpT - dt);
      this.giggleT = Math.max(0, this.giggleT - dt);
      // 耳（空気で後ろへ）
      const air = this.grounded ? 0 : G.clamp(Math.hypot(this.vx, this.vy) / 500, 0, 1);
      this.earFlapV += ((air * 0.7 - this.earFlap) * 60 - this.earFlapV * 6) * dt;
      this.earFlap += this.earFlapV * dt;
      // きょろきょろ
      this.lookT -= dt;
      if (this.lookT < 0) { this.lookTarget = (Math.random() - 0.5) * 0.35; this.lookT = 1.5 + Math.random() * 4; }
      this.look = G.damp(this.look, this.lookTarget, 3, dt);
      this.tailWag += dt * (this.happyT > 0 ? 16 : 5);
    }

    // ---- 描画 ----
    draw(ctx, cam) {
      const sp = this.sp;
      const k = cam.k(G.Z0) * sp.size; // 1単位あたりのpx
      const sx = cam.sx(this.x, G.Z0), sy = cam.sy(this.y, G.Z0);
      const g = this.geom();
      const P = this.parts;
      const strain = G.clamp(this.b * 1.25 - 0.15, 0, 1);
      const tremble = strain > 0.75 ? Math.sin(this.t * 70) * 0.006 * (strain - 0.6) * 3 : 0;
      const gig = this.giggleT > 0 ? Math.sin(this.t * 38) * 0.012 * Math.min(1, this.giggleT * 2) : 0;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-this.tilt);
      ctx.scale(k * (1 + this.sq * 0.6), k * (1 - this.sq));
      ctx.translate(tremble + gig * 0.5, 0);
      const L = g.lift;
      const ts = 1 + 0.18 * Math.max(0, g.bv); // 胴の伸び
      const part = (img, cx, cy, rot, sx2, sy2) => {
        const im = img.img;
        ctx.save();
        ctx.translate(cx, -cy);
        if (rot) ctx.rotate(-rot);
        ctx.drawImage(im, -img.w / 2 * (sx2 || 1), -img.h / 2 * (sy2 || 1), img.w * (sx2 || 1), img.h * (sy2 || 1));
        ctx.restore();
      };
      const flying = !this.grounded || this.linked;
      const hug = G.clamp((g.bv - 0.08) * 3, 0, 1);
      const fly = flying ? 1 : 0;

      // しっぽ（うしろ）
      const T0 = sp.tail;
      if (T0.kind === 'curl') part(P.tail, T0.at[0], T0.at[1] + L, Math.sin(this.tailWag) * 0.15);
      else if (T0.kind === 'long') {
        const sw = Math.sin(this.tailWag * 0.5) * 0.12 + fly * 0.35;
        part(P.tail, T0.at[0] - sw * 0.1, T0.at[1] + L, sw);
      } else if (T0.kind === 'puff') part(P.tail, T0.at[0] - 0.02 * g.bv, T0.at[1] + L, 0);

      // 頭の位置
      const hx = sp.head[0] + 0.03 * g.bv, hy = sp.head[1] + L + 0.05 * Math.max(0, g.bv) + Math.sin(this.t * 2.4) * 0.006;
      const headRot = this.look * 0.4 + (this.happyT > 0 ? Math.sin(this.t * 9) * 0.05 : 0) + gig * 3 + fly * 0.08;
      const headPt = (ux, uy) => {
        const dx = ux - sp.head[0], dy = uy - sp.head[1];
        const c = Math.cos(headRot), s = Math.sin(headRot);
        return [hx + dx * c - dy * s, hy + dx * s + dy * c];
      };
      // 奥の耳
      const E = sp.ears;
      const earRot = (base) => base + this.earFlap * (E.kind === 'long' ? 1.3 : 0.6) + headRot;
      {
        const p = headPt(E.far[0], E.far[1]);
        part(P.earF, p[0], p[1], earRot(E.far[4]));
      }
      // 奥の前足
      const legDraw = (img, sh, paw) => {
        const dx = paw[0] - sh[0], dy = paw[1] - sh[1];
        const len = Math.hypot(dx, dy);
        const ang = Math.atan2(dx, -dy); // 下向き基準
        const mx = (sh[0] + paw[0]) / 2, my = (sh[1] + paw[1]) / 2;
        ctx.save();
        ctx.translate(mx, -my);
        ctx.rotate(-ang);
        const sc = len / 0.5;
        ctx.drawImage(img.img, -img.w / 2, -img.h / 2 * sc, img.w, img.h * sc);
        ctx.restore();
      };
      const sh = [sp.leg.sh[0] + 0.02 * g.bv, sp.leg.sh[1] + L];
      const pawStand = [sp.leg.paw[0], sp.leg.paw[1]];
      const bellyHug = (ang) => [g.bx + Math.cos(ang) * g.r * 0.92, g.by + Math.sin(ang) * g.r * 0.92];
      const pawFly = [sh[0] + 0.26, sh[1] + 0.1];
      const mixP = (a, b, t) => [G.lerp(a[0], b[0], t), G.lerp(a[1], b[1], t)];
      let pawN = mixP(pawStand, bellyHug(0.75), hug);
      let pawF = mixP([pawStand[0] + 0.07, pawStand[1]], bellyHug(0.95), hug);
      if (fly && hug < 0.5) { pawN = mixP(pawN, pawFly, 0.8); pawF = mixP(pawF, [pawFly[0] + 0.05, pawFly[1] + 0.05], 0.8); }
      if (this.happyT > 0 && this.grounded && hug < 0.3) { const up = Math.abs(Math.sin(this.t * 9)) * 0.06; pawN = [pawN[0], pawN[1] + up]; }
      legDraw(P.legFar, [sh[0] + 0.05, sh[1]], pawF);
      part(P.paw, pawF[0] + 0.015, pawF[1] + 0.005, 0, 0.9, 0.9);

      // 後ろ足のもも・胴・おなか
      part(P.thigh, sp.thigh[0] - 0.02 * g.bv, sp.thigh[1] + L * 0.9, 0);
      part(P.torso, sp.torso[0], sp.torso[1] + L, 0.05, ts, ts);
      // おなか（ふくらむ）
      {
        const s = g.r / sp.belly[2];
        part(P.belly, g.bx, g.by, 0, s, s);
        // ぱんぱんのつや
        if (g.bv > 0.35) {
          ctx.save();
          ctx.globalAlpha = G.clamp((g.bv - 0.35) * 0.9, 0, 0.45);
          const gr = ctx.createRadialGradient(g.bx - g.r * 0.35, -(g.by + g.r * 0.4), 0, g.bx - g.r * 0.3, -(g.by + g.r * 0.35), g.r * 0.55);
          gr.addColorStop(0, 'rgba(255,255,255,0.9)');
          gr.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.arc(g.bx, -g.by, g.r * 0.95, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // へそ（ちいさなくぼみ）
        ctx.fillStyle = 'rgba(120,90,70,0.18)';
        ctx.beginPath(); ctx.ellipse(g.bx + g.r * 0.15, -(g.by - g.r * 0.05), 0.012 * (1 + g.bv), 0.008, 0, 0, Math.PI * 2); ctx.fill();
      }
      // 後ろ足（前に出ている足先）
      part(P.foot, sp.foot[0] + 0.06 * g.bv, sp.foot[1] + L * 0.8 + 0.02 * fly, fly * 0.3);
      // 手前の前足
      legDraw(P.leg, sh, pawN);
      part(P.paw, pawN[0] + 0.015, pawN[1] + 0.005, 0);

      // 頭
      part(P.head, hx, hy, headRot);
      // 頬のふくらみ（がまん中）
      if (strain > 0.4) {
        ctx.save();
        const p = headPt(sp.muzzle[0] - 0.07, sp.muzzle[1] - 0.02);
        const cs = (strain - 0.4) * 0.09;
        ctx.globalAlpha = 0.9;
        part(P.muzzle, p[0], p[1], headRot, 0.6 + cs * 6, 0.7 + cs * 6);
        ctx.restore();
      }
      {
        const p = headPt(sp.muzzle[0], sp.muzzle[1]);
        part(P.muzzle, p[0], p[1], headRot);
      }
      // 手前の耳
      {
        const p = headPt(E.near[0], E.near[1]);
        part(P.earN, p[0], p[1], earRot(E.near[4]));
      }
      this.drawFace(ctx, headPt, headRot, strain);
      ctx.restore();
    }

    drawFace(ctx, headPt, headRot, strain) {
      const sp = this.sp;
      const happy = this.happyT > 0 || this.giggleT > 0 || (this.linked);
      const surprise = this.surpriseT > 0;
      const squeeze = strain > 0.62 && !surprise;
      const bump = this.bumpT > 0.35;
      const eyeCol = sp.eyeCol || [34, 24, 20];
      const Y = (v) => -v;
      // ほっぺの赤み
      const blush = Math.max(strain * 0.55, happy ? 0.35 : 0.12);
      {
        const p = headPt(sp.eyeN[0] + 0.02, sp.eyeN[1] - 0.085);
        const gr = ctx.createRadialGradient(p[0], Y(p[1]), 0, p[0], Y(p[1]), 0.07);
        gr.addColorStop(0, 'rgba(245,120,130,' + (0.55 * blush).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(245,120,130,0)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(p[0], Y(p[1]), 0.07, 0, Math.PI * 2); ctx.fill();
      }
      const eye = (def, far) => {
        const p = headPt(def[0], def[1]);
        const r = def[2] * (surprise ? 1.25 : 1);
        const cx = p[0], cy = Y(p[1]);
        const sxx = far ? 0.72 : 1;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-headRot);
        ctx.scale(sxx, 1);
        ctx.lineCap = 'round';
        ctx.lineWidth = r * 0.42;
        ctx.strokeStyle = 'rgb(40,28,24)';
        if (squeeze || bump) {
          // ぎゅっとつむった目（＞ ＜）
          ctx.beginPath();
          ctx.moveTo(-r * 0.9, -r * 0.55); ctx.lineTo(r * 0.45, 0); ctx.lineTo(-r * 0.9, r * 0.55);
          ctx.stroke();
        } else if (happy && !surprise) {
          // にっこり目
          ctx.beginPath();
          ctx.arc(0, r * 0.35, r * 0.85, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        } else if (this.blink > 0) {
          ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.quadraticCurveTo(0, r * 0.35, r * 0.9, 0); ctx.stroke();
        } else {
          const gr = ctx.createRadialGradient(-r * 0.25, -r * 0.3, 0, 0, 0, r);
          gr.addColorStop(0, G.rgb(eyeCol, 1.6));
          gr.addColorStop(0.55, G.rgb(eyeCol, 1));
          gr.addColorStop(1, 'rgb(14,10,8)');
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.08, 0, 0, Math.PI * 2); ctx.fill();
          if (sp.eyeCol && sp === SPECIES.kitten) {
            ctx.fillStyle = 'rgb(16,12,10)';
            ctx.beginPath(); ctx.ellipse(r * 0.05, 0, r * (surprise ? 0.62 : 0.32), r * 0.86, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,255,255,0.95)';
          ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.38, r * 0.3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath(); ctx.arc(r * 0.35, r * 0.35, r * 0.13, 0, Math.PI * 2); ctx.fill();
          // 下まぶたの毛の影
          ctx.strokeStyle = 'rgba(60,40,30,0.25)'; ctx.lineWidth = r * 0.18;
          ctx.beginPath(); ctx.arc(0, 0, r * 1.12, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
        }
        ctx.restore();
      };
      eye(sp.eyeF, true);
      eye(sp.eyeN, false);
      // 鼻
      {
        const p = headPt(sp.nose[0], sp.nose[1]);
        const r = sp.nose[2] * (sp === SPECIES.rabbit ? 1 + Math.sin(this.t * 18) * 0.12 : 1);
        ctx.save();
        ctx.translate(p[0], Y(p[1]));
        ctx.rotate(-headRot);
        const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r * 1.2);
        gr.addColorStop(0, G.rgb(sp.noseCol, 1.5));
        gr.addColorStop(1, G.rgb(sp.noseCol, 0.85));
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.45);
        ctx.quadraticCurveTo(0, -r * 0.95, r * 0.9, -r * 0.4);
        ctx.quadraticCurveTo(r * 0.5, r * 0.75, 0, r * 0.75);
        ctx.quadraticCurveTo(-r * 0.6, r * 0.7, -r, -r * 0.45);
        ctx.fill();
        ctx.restore();
      }
      // 口
      {
        const p = headPt(sp.nose[0] - 0.035, sp.nose[1] - 0.05);
        ctx.save();
        ctx.translate(p[0], Y(p[1]));
        ctx.rotate(-headRot);
        const s = sp.nose[2];
        ctx.strokeStyle = 'rgba(70,40,34,0.85)';
        ctx.lineWidth = s * 0.28;
        ctx.lineCap = 'round';
        const laugh = (happy || surprise || this.linked) && !squeeze;
        if (laugh) {
          const o = surprise ? 1.2 : 0.9 + Math.abs(Math.sin(this.t * 14)) * 0.3;
          ctx.fillStyle = 'rgb(120,40,46)';
          ctx.beginPath();
          ctx.moveTo(-s * 0.9, -s * 0.2);
          ctx.quadraticCurveTo(0, -s * 0.05, s * 0.8, -s * 0.25);
          ctx.quadraticCurveTo(s * 0.5, s * 1.5 * o, -s * 0.2, s * 1.4 * o);
          ctx.quadraticCurveTo(-s * 0.9, s * 0.9 * o, -s * 0.9, -s * 0.2);
          ctx.fill();
          ctx.fillStyle = 'rgb(236,120,130)';
          ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 1.0 * o, s * 0.45, s * 0.3 * o, 0, 0, Math.PI * 2); ctx.fill();
        } else if (squeeze) {
          ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.35); ctx.quadraticCurveTo(0, s * 0.1, s * 0.6, s * 0.35); ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(s * 0.35, -s * 0.5); ctx.lineTo(s * 0.35, 0);
          ctx.quadraticCurveTo(0, s * 0.55, -s * 0.5, s * 0.1);
          ctx.moveTo(s * 0.35, 0); ctx.quadraticCurveTo(s * 0.7, s * 0.5, s * 1.05, s * 0.15);
          ctx.stroke();
        }
        ctx.restore();
      }
      // ひげ
      if (sp.whisk) {
        const p = headPt(sp.muzzle[0] + 0.01, sp.muzzle[1] + 0.005);
        ctx.save();
        ctx.translate(p[0], Y(p[1]));
        ctx.rotate(-headRot);
        ctx.strokeStyle = 'rgba(250,250,250,0.7)';
        ctx.lineWidth = 0.004;
        const tw = Math.sin(this.t * 6) * 0.01;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath(); ctx.moveTo(0.02, i * 0.012);
          ctx.quadraticCurveTo(0.12, i * 0.03 + tw, 0.2, i * 0.05 + 0.01 + tw); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-0.02, i * 0.012);
          ctx.quadraticCurveTo(-0.08, i * 0.025, -0.12, i * 0.04 + 0.01); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 地面の影
    drawShadow(ctx, cam, W) {
      const sup = W.surfaceAt(this.x);
      const hgt = Math.max(0, this.y - sup);
      const k = cam.k(G.Z0);
      const g = this.geom();
      const w = (this.sp.size * (0.42 + g.r * 0.9)) * (1 + hgt / 120);
      const a = 0.42 / (1 + hgt / 40);
      const sx = cam.sx(this.x, G.Z0), sy = cam.sy(sup, G.Z0);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(G.SHADOW, sx - w * k * 0.5, sy - w * k * 0.09, w * k, w * k * 0.2);
      ctx.restore();
    }
  }
  G.Animal = Animal;
})(window.G);
