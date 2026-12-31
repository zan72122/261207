// Headless and browser play use the same fixed-step model. Distances are in
// carriage units, angles in radians, touch displacements in viewport heights.
(function (root) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const step = 1 / 120;
  const goal = 24;

  class Ride {
    constructor(emit = () => {}) {
      this.emit = emit;
      this.time = this.count = this.power = this.lift = this.down = 0;
      this.dx = this.dy = this.side = this.sinceUp = this.pulse = this.bonus = 0;
      this.held = this.lock = false;
      this.arm = 1;
      this.stretch = this.speed = this.tilt = this.spin = 0;
      this.echo = [0, 0];
      this.omega = [0, 0];
      this.sign = 1;
      this.gaze = 'AWAY';
      this.timer = 4.8;
      this.who = 0;
      this.caught = this.reaction = this.immune = 0;
      this.last = 'READY';
      this.riding = false;
      this.boarded = this.patrolTime = 0;
      this.patrolX = 3.95;
    }
    get stage() { return Math.min(2, Math.floor(this.count / 8)); }
    get flags() { return Math.floor(this.count / 4); }
    get done() { return this.count === goal; }
    get warning() { return [0.92, 0.80, 0.69][this.stage]; }
    press() {
      if (this.done || this.lock || this.held || this.reaction > 0) return;
      this.riding = this.held = true;
      this.dx = this.dy = 0;
      if (this.down <= 0) {
        this.lift = Math.min(1, this.lift + 0.235);
        this.emit('grip');
      }
    }
    move(x, y) {
      if (!this.held || this.done) return;
      const drag = clamp(y, -0.24, 0.35);
      if (this.down <= 0) {
        const remaining = (1 - this.lift) / 3.65;
        if (drag >= this.dy + remaining) this.lift = 1;
        else this.lift = Math.max(0, this.lift + (drag - this.dy) * 3.65);
      }
      this.dy = drag;
      this.dx = clamp(x, -0.32, 0.32);
    }
    release() {
      if (this.held && this.down <= 0 && !this.done) {
        // A fast drag may begin and end between two display frames.
        if (this.lift >= 1) this.crest();
        else this.last = 'SHORT';
      }
      this.lock = this.held = false;
      this.sinceUp = this.dx = this.dy = 0;
    }
    surprise() {
      this.caught++;
      this.last = 'CAUGHT';
      this.lock = this.held;
      this.held = false;
      this.dx = this.dy = 0;
      this.down = 0;
      this.pulse = 0;
      this.reaction = 1.08;
      this.gaze = 'GASP';
      this.timer = this.reaction;
      this.emit('gasp');
    }
    crest() {
      if (this.gaze === 'LOOK') return this.surprise();
      const hard = this.dy >= 0.165;
      this.last = hard ? 'POWER' : 'CLEAN';
      if (hard) this.power++;
      this.count++;
      this.down = 0.48;
      this.pulse = 1;
      this.bonus = hard ? 1 : 0;
      this.sign = Math.abs(this.dx) > 0.04 ? Math.sign(this.dx) : -this.sign;
      this.emit(this.last);
      if (this.count % 4 === 0) this.emit('station');
      if (this.done) {
        this.gaze = 'AWAY';
        this.held = false;
        this.dx = this.dy = 0;
        this.emit('finish');
      }
    }
    // Load passes through the handle and two loose hangers. Neither the
    // passenger nor the adjacent hangers read the rep count as a trigger.
    springs(dt) {
      const muscle = 1 + this.count * 0.033 + this.power * 0.012;
      this.arm += (muscle - this.arm) * (1 - Math.exp(-13 * dt));
      const load = (this.arm - 1) * 0.14 +
        this.arm * (0.042 * this.lift + this.pulse * (0.14 + 0.14 * this.bonus));
      this.speed += (155 * (load - this.stretch) - 14 * this.speed) * dt;
      this.stretch += this.speed * dt;
      this.side += (this.dx - this.side) * (1 - Math.exp(-11 * dt));
      const pull = this.sign * Math.max(0, this.speed) * (0.43 + this.bonus * 0.28) + 1.45 * this.side;
      this.spin += (49 * (pull - this.tilt) - 6.5 * this.spin) * dt;
      this.tilt = clamp(this.tilt + this.spin * dt, -0.72, 0.72);
      for (let i = 0; i < 2; i++) {
        const k = i ? 43 : 35;
        this.omega[i] += (k * (this.tilt * (i ? 0.88 : 0.96) - this.echo[i])
          - 4.3 * this.omega[i]) * dt;
        this.echo[i] += this.omega[i] * dt;
      }
    }
    watch(dt) {
      if (this.done || !this.riding) return;
      this.timer -= dt;
      this.immune -= dt;
      if (this.gaze === 'AWAY') {
        const left = Math.abs(this.echo[0]), right = Math.abs(this.echo[1]);
        const wave = this.immune <= 0 && Math.max(left, right) > [0.252, 0.22, 0.204][this.stage];
        if (wave || this.timer <= 0) {
          this.who = this.stage === 2 && this.who !== 2
            ? 2 : wave ? Number(right > left) : 1 - (this.who % 2);
          this.gaze = 'WARN';
          this.timer = this.warning;
          this.emit(wave ? 'rattle' : 'turn');
        }
      } else if (this.timer <= 0) {
        if (this.gaze === 'WARN') {
          this.gaze = 'LOOK';
          this.timer = 0.83 + 0.12 * this.stage;
          this.emit('eye');
        } else {
          this.gaze = 'AWAY';
          this.timer = [4.8, 3.65, 2.85][this.stage];
          this.immune = 2.13;
          this.emit('safe');
        }
      }
      if (this.gaze === 'LOOK' && (this.held || this.lift > 0.38)) this.surprise();
    }
    tick(dt = step) {
      this.time += dt;
      this.sinceUp += dt;
      this.reaction = Math.max(0, this.reaction - dt);
      this.pulse = Math.max(0, this.pulse - dt * 2.5);
      if (this.pulse === 0) this.bonus = 0;
      if (this.down > 0) {
        this.down = Math.max(0, this.down - dt);
        const u = Math.min(1, this.down / 0.405);
        this.lift = u * u * (3 - 2 * u);
      } else if (this.held && !this.done) {
        this.lift = Math.min(1, this.lift + dt * (1.18 + 0.35 * this.dy));
      } else if (this.sinceUp > 0.105 || this.reaction > 0) {
        this.lift = Math.max(0, this.lift - dt * (this.reaction > 0 ? 5.8 : 2.35));
      }
      this.springs(dt);
      this.watch(dt);
      if (this.stage >= 1) this.boarded = Math.min(1, this.boarded + dt * 2.3);
      if (this.stage === 2) {
        this.patrolTime += dt;
        const inspect = this.who === 2 && this.gaze !== 'AWAY';
        const target = inspect ? 1.98 : 2.69 + 0.81 * Math.cos(this.patrolTime * 1.84);
        this.patrolX += clamp(target - this.patrolX, -3.4 * dt, 3.4 * dt);
      }
      if (this.held && this.down === 0 && this.lift >= 1 && !this.done) this.crest();
    }
  }
  Ride.step = step;
  Ride.goal = goal;
  if (typeof module !== 'undefined') module.exports = Ride;
  else root.Ride = Ride;
})(globalThis);
