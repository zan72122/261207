// c229 — shared helpers: materials, geometry, mesh shortcuts, synthesized sound.
'use strict';
const T = THREE;

const KIT = (() => {
  const matCache = new Map();
  function mat(color, o = {}) {
    const key = color + '|' + JSON.stringify(o);
    if (matCache.has(key)) return matCache.get(key);
    const m = new T.MeshStandardMaterial({
      color,
      roughness: o.rough ?? 0.72,
      metalness: o.metal ?? 0,
      emissive: o.emissive ?? 0x000000,
      emissiveIntensity: o.ei ?? 1,
      transparent: !!o.opacity && o.opacity < 1,
      opacity: o.opacity ?? 1,
      side: o.side ?? T.FrontSide,
      flatShading: !!o.flat,
    });
    matCache.set(key, m);
    return m;
  }
  // unique (not cached) material, for things whose colour / emissive animates
  function own(color, o = {}) {
    const m = mat(color, o).clone();
    return m;
  }

  // Box with rounded edges; vertices on a quarter-circle profile, normals radial.
  const rbCache = new Map();
  function roundBox(w, h, d, r, s = 3) {
    const key = [w, h, d, r, s].join(',');
    if (rbCache.has(key)) return rbCache.get(key);
    r = Math.max(0.001, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
    const n = 2 * s + 1;
    const g = new T.BoxGeometry(1, 1, 1, n, n, n);
    const pos = g.attributes.position,
      nor = g.attributes.normal;
    const half = [w / 2, h / 2, d / 2];
    const map = (u, hf) => {
      const k = Math.round((u + 0.5) * n),
        inner = hf - r;
      if (k <= s) return -inner - r * (1 - k / s);
      if (k >= n - s) return inner + r * ((k - (n - s)) / s);
      return -inner + 2 * inner * ((k - s) / (n - 2 * s));
    };
    const v = new T.Vector3(),
      c = new T.Vector3(),
      o = new T.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(map(pos.getX(i), half[0]), map(pos.getY(i), half[1]), map(pos.getZ(i), half[2]));
      c.set(
        Math.max(-half[0] + r, Math.min(half[0] - r, v.x)),
        Math.max(-half[1] + r, Math.min(half[1] - r, v.y)),
        Math.max(-half[2] + r, Math.min(half[2] - r, v.z))
      );
      o.subVectors(v, c);
      if (o.lengthSq() < 1e-12) {
        o.set(nor.getX(i), nor.getY(i), nor.getZ(i));
      }
      o.normalize();
      v.copy(c).addScaledVector(o, r);
      pos.setXYZ(i, v.x, v.y, v.z);
      nor.setXYZ(i, o.x, o.y, o.z);
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    g.computeBoundingSphere();
    rbCache.set(key, g);
    return g;
  }

  const geoCache = new Map();
  function cached(key, make) {
    if (!geoCache.has(key)) geoCache.set(key, make());
    return geoCache.get(key);
  }
  const sphere = (r, ws = 20, hs = 14) => cached('s' + r + ',' + ws, () => new T.SphereGeometry(r, ws, hs));
  const cyl = (rt, rb, h, seg = 20) => cached('c' + [rt, rb, h, seg], () => new T.CylinderGeometry(rt, rb, h, seg));
  const box = (w, h, d) => cached('b' + [w, h, d], () => new T.BoxGeometry(w, h, d));
  const torus = (r, t, arc = Math.PI * 2, rs = 10, ts = 28) =>
    cached('t' + [r, t, arc, rs, ts], () => new T.TorusGeometry(r, t, rs, ts, arc));

  function mesh(geo, material, parent, x = 0, y = 0, z = 0, o = {}) {
    const m = new T.Mesh(geo, material);
    m.position.set(x, y, z);
    if (o.rx) m.rotation.x = o.rx;
    if (o.ry) m.rotation.y = o.ry;
    if (o.rz) m.rotation.z = o.rz;
    if (o.s) Array.isArray(o.s) ? m.scale.set(o.s[0], o.s[1], o.s[2]) : m.scale.setScalar(o.s);
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.recv ?? true;
    if (parent) parent.add(m);
    return m;
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    if (parent) parent.add(g);
    return g;
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  function angDamp(a, b, k, dt) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * (1 - Math.exp(-k * dt));
  }

  // ---------------- sound (Web Audio, synthesized; no files) ----------------
  const SFX = (() => {
    let ctx = null,
      master = null;
    function init() {
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    function tone(type, f0, f1, dur, vol = 0.3, at = 0) {
      if (!ctx) return;
      const t = ctx.currentTime + at;
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    function noise(dur, freq, vol = 0.2, at = 0) {
      if (!ctx) return;
      const t = ctx.currentTime + at;
      const len = Math.ceil(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = ctx.createBufferSource(),
        f = ctx.createBiquadFilter(),
        g = ctx.createGain();
      s.buffer = buf;
      f.type = 'bandpass';
      f.frequency.value = freq;
      g.gain.value = vol;
      s.connect(f).connect(g).connect(master);
      s.start(t);
    }
    return {
      init,
      grab: () => tone('sine', 520, 700, 0.09, 0.18),
      plink: () => {
        tone('sine', 660, 990, 0.12, 0.25);
        tone('triangle', 990, 1320, 0.1, 0.12, 0.08);
      },
      hop: () => {
        tone('sine', 500, 900, 0.14, 0.2);
        tone('sine', 900, 500, 0.14, 0.2, 0.16);
      },
      are: () => {
        tone('triangle', 300, 340, 0.18, 0.3);
        tone('triangle', 360, 620, 0.32, 0.3, 0.18);
      },
      bare: () => {
        tone('square', 1180, 1180, 0.07, 0.12);
        tone('square', 1480, 1480, 0.1, 0.12, 0.1);
      },
      slip: () => tone('sawtooth', 300, 160, 0.25, 0.08),
      puzzled: () => tone('sine', 420, 380, 0.25, 0.15),
      laugh: (n = 5, base = 280) => {
        for (let i = 0; i < n; i++) {
          tone('sawtooth', base * (1 + (i % 2) * 0.12), base * 0.8, 0.11, 0.08, i * 0.15);
          noise(0.09, 1100, 0.07, i * 0.15);
        }
      },
      puff: () => noise(0.3, 600, 0.25),
      thud: () => {
        tone('sine', 160, 60, 0.18, 0.35);
        noise(0.12, 300, 0.12);
      },
      step: () => tone('sine', 140, 90, 0.05, 0.04),
      fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.22, 0.22, i * 0.14)),
      shrug: () => {
        tone('sine', 400, 300, 0.2, 0.18);
        tone('sine', 300, 400, 0.2, 0.18, 0.22);
      },
    };
  })();

  return { mat, own, roundBox, sphere, cyl, box, torus, mesh, group, clamp, lerp, ease, damp, angDamp, SFX };
})();
