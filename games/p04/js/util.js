// p04 — 共通の道具（乱数・ノイズ・イージング・トゥイーン・ジオメトリ結合）
(function () {
  'use strict';
  const T = THREE;
  const P4 = (window.P4 = window.P4 || {});

  P4.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  P4.lerp = (a, b, t) => a + (b - a) * t;
  P4.smooth = (t) => t * t * (3 - 2 * t);

  P4.ease = {
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    in: (t) => t * t,
    inCubic: (t) => t * t * t,
    outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    outElastic: (t) =>
      t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * ((2 * Math.PI) / 3)) + 1,
  };

  // 乱数（種あり）
  P4.mulberry32 = function (a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  P4.rng = P4.mulberry32(20261210);
  P4.rand = (a = 0, b = 1) => a + (b - a) * P4.rng();
  P4.pick = (arr) => arr[Math.floor(P4.rng() * arr.length) % arr.length];

  // Perlin ノイズ（改良版）
  const perm = new Uint8Array(512);
  {
    const r = P4.mulberry32(7);
    const p = [];
    for (let i = 0; i < 256; i++) p.push(i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const tmp = p[i];
      p[i] = p[j];
      p[j] = tmp;
    }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  }
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  function grad(h, x, y, z) {
    h &= 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
  }
  P4.noise3 = function (x, y, z) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z);
    const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z;
    const B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
    const L = P4.lerp;
    return L(
      L(L(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
        L(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
      L(L(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
        L(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v),
      w
    );
  };
  P4.fbm3 = function (x, y, z, oct = 3) {
    let s = 0, a = 1, f = 1, n = 0;
    for (let i = 0; i < oct; i++) {
      s += a * P4.noise3(x * f, y * f, z * f);
      n += a;
      a *= 0.5;
      f *= 2.03;
    }
    return s / n;
  };

  // ── トゥイーン（ゲーム時計で動く） ──
  const tweens = [];
  P4.tween = function (dur, fn, done) {
    const tw = { t: 0, dur: Math.max(1e-4, dur), fn, done, dead: false };
    tweens.push(tw);
    fn(0);
    return tw;
  };
  P4.updateTweens = function (dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      if (tw.dead) { tweens.splice(i, 1); continue; }
      tw.t += dt;
      const k = Math.min(1, tw.t / tw.dur);
      tw.fn(k);
      if (k >= 1) {
        tweens.splice(i, 1);
        if (tw.done) tw.done();
      }
    }
  };
  P4.anim = (dur, fn) => new Promise((res) => P4.tween(dur, fn, res));
  P4.wait = (sec) => new Promise((res) => P4.tween(sec, () => {}, res));

  // ── 行列ヘルパ ──
  const _v = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler();
  P4.mat4 = function (p, r, s) {
    p = p || [0, 0, 0];
    if (r && r.isQuaternion) _q.copy(r);
    else if (r) _q.setFromEuler(_e.set(r[0] || 0, r[1] || 0, r[2] || 0, r[3] || 'XYZ'));
    else _q.identity();
    if (s == null) _s.set(1, 1, 1);
    else if (typeof s === 'number') _s.set(s, s, s);
    else _s.set(s[0], s[1], s[2]);
    return new T.Matrix4().compose(_v.set(p[0], p[1], p[2]), _q, _s);
  };

  // 複数ジオメトリを1つに（行列適用・頂点色つき）
  P4.mergeGeometries = function (items) {
    let nv = 0, ni = 0;
    const hasColor = items.some((it) => it.color || it.geo.attributes.color);
    const prepped = items.map((it) => {
      const g = it.geo.clone();
      if (it.matrix) g.applyMatrix4(it.matrix);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.index) {
        const n = g.attributes.position.count;
        const idx = new Uint32Array(n);
        for (let i = 0; i < n; i++) idx[i] = i;
        g.setIndex(new T.BufferAttribute(idx, 1));
      }
      nv += g.attributes.position.count;
      ni += g.index.count;
      return { g, color: it.color };
    });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
    const col = hasColor ? new Float32Array(nv * 3) : null;
    const idx = new Uint32Array(ni);
    let vo = 0, io = 0;
    for (const { g, color } of prepped) {
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color;
      const cnt = p.count;
      for (let i = 0; i < cnt; i++) {
        pos[(vo + i) * 3] = p.getX(i); pos[(vo + i) * 3 + 1] = p.getY(i); pos[(vo + i) * 3 + 2] = p.getZ(i);
        nor[(vo + i) * 3] = n.getX(i); nor[(vo + i) * 3 + 1] = n.getY(i); nor[(vo + i) * 3 + 2] = n.getZ(i);
        if (u) { uv[(vo + i) * 2] = u.getX(i); uv[(vo + i) * 2 + 1] = u.getY(i); }
        if (col) {
          let r = 1, gg = 1, b = 1;
          if (c) { r = c.getX(i); gg = c.getY(i); b = c.getZ(i); }
          if (color) { r *= color.r; gg *= color.g; b *= color.b; }
          col[(vo + i) * 3] = r; col[(vo + i) * 3 + 1] = gg; col[(vo + i) * 3 + 2] = b;
        }
      }
      const ia = g.index.array;
      for (let i = 0; i < ia.length; i++) idx[io + i] = ia[i] + vo;
      vo += cnt;
      io += ia.length;
      g.dispose();
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    if (col) out.setAttribute('color', new T.BufferAttribute(col, 3));
    out.setIndex(new T.BufferAttribute(idx, 1));
    out.computeBoundingSphere();
    out.computeBoundingBox();
    return out;
  };

  // 材質ごとに部品を集めて1メッシュにまとめる
  class Builder {
    constructor() { this.map = new Map(); }
    add(mat, geo, p, r, s, color) {
      if (!this.map.has(mat)) this.map.set(mat, []);
      this.map.get(mat).push({ geo, matrix: P4.mat4(p, r, s), color: color != null ? new T.Color(color) : null });
      return this;
    }
    addM(mat, geo, matrix, color) {
      if (!this.map.has(mat)) this.map.set(mat, []);
      this.map.get(mat).push({ geo, matrix, color: color != null ? new T.Color(color) : null });
      return this;
    }
    // a→b を結ぶ円柱
    bar(mat, a, b, r, seg = 10, color, r2) {
      const va = new T.Vector3(a[0], a[1], a[2]), vb = new T.Vector3(b[0], b[1], b[2]);
      const d = vb.clone().sub(va);
      const len = d.length();
      const geo = new T.CylinderGeometry(r2 != null ? r2 : r, r, len, seg, 1, false);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      const mid = va.clone().add(vb).multiplyScalar(0.5);
      return this.addM(mat, geo, new T.Matrix4().compose(mid, q, new T.Vector3(1, 1, 1)), color);
    }
    build(cast = true, receive = true) {
      const g = new T.Group();
      for (const [mat, items] of this.map) {
        const geo = P4.mergeGeometries(items);
        const mesh = new T.Mesh(geo, mat);
        mesh.castShadow = cast;
        mesh.receiveShadow = receive;
        g.add(mesh);
      }
      return g;
    }
  }
  P4.Builder = Builder;

  // 頂点を法線方向にノイズで揺らす（でこぼこ）
  P4.lumpy = function (geo, amp, freq, seed = 0) {
    const p = geo.attributes.position;
    const v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const len = v.length() || 1;
      const n = P4.fbm3(v.x * freq + seed, v.y * freq + seed * 1.7, v.z * freq - seed, 3);
      v.multiplyScalar((len + n * amp) / len);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  };

  // 頂点色：下ほど暗く（簡易な陰影）
  P4.shadeByHeight = function (geo, base, lo = 0.55, hi = 1.0, y0 = -1, y1 = 1) {
    const p = geo.attributes.position;
    const c = new Float32Array(p.count * 3);
    const bc = new T.Color(base);
    for (let i = 0; i < p.count; i++) {
      const k = P4.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1);
      const s = P4.lerp(lo, hi, k);
      c[i * 3] = bc.r * s; c[i * 3 + 1] = bc.g * s; c[i * 3 + 2] = bc.b * s;
    }
    geo.setAttribute('color', new T.BufferAttribute(c, 3));
    return geo;
  };

  P4.disposeTree = function (obj) {
    obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  };
})();
