'use strict';
// ---------- math & helpers ----------
const TAU = Math.PI * 2;
const W = 1600, H = 900;          // logical stage size
const FLOOR_Y = 600;              // wall / floor seam
const VP = { x: 800, y: 250 };    // vanishing point
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const invLerp = (a, b, v) => (v - a) / (b - a);
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const sign = (v) => (v < 0 ? -1 : 1);
const approach = (cur, target, rate, dt) => target + (cur - target) * Math.exp(-rate * dt);
const angLerp = (a, b, t) => { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * t; };

const Ease = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  sine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inCubic: (t) => t * t * t,
};

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// smooth 1D value noise (for idle drifting)
const _nperm = (() => { const r = mulberry32(7); const a = []; for (let i = 0; i < 512; i++) a.push(r() * 2 - 1); return a; })();
function noise1(x) {
  const i = Math.floor(x), f = x - i;
  const a = _nperm[i & 511], b = _nperm[(i + 1) & 511];
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
}

function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, amt) { // amt -1..1 : darken / lighten
  const [r, g, b] = hexToRgb(hex);
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }
function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

// depth scale: things lower on screen (nearer) are a bit bigger
function depthScale(y) { return 1 + (y - 640) * 0.0016; }

// oblique extrusion vector for blocks / boxes (depth goes up-right a little, towards vanishing point)
function depthVec(x, y, d) {
  return { x: (VP.x - x) * d * 0.0008 + d * 0.36, y: -d * 0.5 };
}

// ---------- coroutine scheduler ----------
// generators receive dt from each `yield`
const Tasks = {
  list: [],
  spawn(gen, tag) {
    const t = { gen, done: false, tag };
    const r = gen.next();
    if (r.done) t.done = true; else this.list.push(t);
    return t;
  },
  update(dt) {
    const l = this.list;
    for (let i = 0; i < l.length; i++) {
      const t = l[i];
      if (t.done) continue;
      try {
        const r = t.gen.next(dt);
        if (r.done) t.done = true;
      } catch (e) { console.error(e); t.done = true; }
    }
    if (l.some((t) => t.done)) this.list = l.filter((t) => !t.done);
  },
  cancel(t) { if (t && !t.done) { t.done = true; try { t.gen.return(); } catch (e) { /* ignore */ } } },
  cancelTag(tag) { for (const t of this.list) if (t.tag === tag) this.cancel(t); },
};

function* wait(sec) { let t = 0; while (t < sec) t += yield; }
function* waitUntil(fn) { while (!fn()) yield; }
function* during(fn) { while (true) { const dt = yield; if (fn(dt)) return; } }
function* tween(dur, fn, ease = Ease.inOut) {
  let t = 0; fn(0, 0);
  while (t < dur) { t += yield; fn(ease(Math.min(1, t / dur)), Math.min(1, t / dur)); }
}
// tween object props from current values to target
function* to(obj, props, dur, ease = Ease.inOut) {
  const from = {};
  for (const k in props) from[k] = obj[k];
  yield* tween(dur, (e) => { for (const k in props) obj[k] = lerp(from[k], props[k], e); }, ease);
}
function* all(...gens) {
  const st = gens.filter(Boolean).map((g) => ({ g, done: g.next().done }));
  while (st.some((s) => !s.done)) {
    const dt = yield;
    for (const s of st) if (!s.done) s.done = s.g.next(dt).done;
  }
}
function* seq(...gens) { for (const g of gens) yield* g; }
function* call(fn) { fn(); }
function* every(interval, count, fn) { for (let i = 0; i < count; i++) { fn(i); yield* wait(interval); } }

// simple particles (sparkles, dust, puffs)
const Particles = {
  list: [],
  add(p) { this.list.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 1, age: 0, size: 4, g: 0, kind: 'spark', color: '#fff8d0', drag: 1 }, p)); },
  update(dt) {
    for (const p of this.list) {
      p.age += dt; p.vy += p.g * dt;
      p.vx *= Math.pow(p.drag, dt); p.vy *= Math.pow(p.drag, dt);
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  },
};
