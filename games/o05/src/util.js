export const { PI, sin, cos, abs, min, max, sqrt, pow, floor, hypot, atan2, exp, sign, round } = Math;
export const TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
export const damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt);
export const outBack = (t, s = 1.7) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
export const outCubic = (t) => 1 - (1 - t) ** 3;
export const inCubic = (t) => t * t * t;
export const outElastic = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : pow(2, -9 * t) * sin((t * 8 - 0.75) * (TAU / 3)) + 1);
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (a) => a[floor(Math.random() * a.length)];
export const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Everything that moves over time runs through here, so the game can be
// advanced in fixed steps for testing and pauses cleanly when hidden.
const tweens = [];
export function tween(dur, fn, { delay = 0, ease = (t) => t, done } = {}) {
  const t = { dur, fn, ease, done, t: -delay, dead: false };
  tweens.push(t);
  return t;
}
export const after = (delay, done) => tween(0.0001, () => {}, { delay, done });
export function runTweens(dt) {
  for (let i = 0; i < tweens.length; i++) {
    const w = tweens[i];
    if (w.dead) continue;
    w.t += dt;
    if (w.t < 0) continue;
    const k = min(1, w.t / w.dur);
    w.fn(w.ease(k), k);
    if (k >= 1) {
      w.dead = true;
      w.done && w.done();
    }
  }
  let n = 0;
  for (const w of tweens) if (!w.dead) tweens[n++] = w;
  tweens.length = n;
}

// A one-dimensional spring for squashes and wobbles.
export class Spring {
  constructor(x = 0, k = 180, c = 12) {
    this.x = x;
    this.v = 0;
    this.to = x;
    this.k = k;
    this.c = c;
  }
  step(dt) {
    const n = dt > 0.012 ? 3 : 1, h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += ((this.to - this.x) * this.k - this.v * this.c) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}

// The two sides of the shop, pink and sky. ?area=0 shows the shop without them (used by the measurement in METHOD2.md).
export const AREA = !/[?&]area=0/.test(location.search);
