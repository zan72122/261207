// One chocolate: its mold, the poured liquid, its toppings, the set slab and its fragments.
(function () {
  'use strict';
  const T3 = THREE;

  // ---- spatial hash for "is this vertex on the drawn outline?" ----
  function segHash(poly, cell) {
    const map = new Map();
    const key = (i, j) => i * 73856093 ^ j * 19349663;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[j], b = poly[i];
      const x0 = Math.floor((Math.min(a.x, b.x) - 0.12) / cell), x1 = Math.floor((Math.max(a.x, b.x) + 0.12) / cell);
      const y0 = Math.floor((Math.min(a.y, b.y) - 0.12) / cell), y1 = Math.floor((Math.max(a.y, b.y) + 0.12) / cell);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
        const k = key(x, y);
        let l = map.get(k); if (!l) { l = []; map.set(k, l); }
        l.push(a, b);
      }
    }
    return function near(p, r) {
      const l = map.get(key(Math.floor(p.x / cell), Math.floor(p.y / cell)));
      if (!l) return false;
      for (let i = 0; i < l.length; i += 2) if (G.distSeg(p, l[i], l[i + 1]) < r) return true;
      return false;
    };
  }

  function slabGeometry(poly, t, nearOutline, rnd) {
    const A = Math.abs(G.area(poly));
    const bev = Math.max(0.02, Math.min(0.14, t * 0.18, Math.sqrt(A) * 0.07));
    const shape = new T3.Shape(poly.map(p => new T3.Vector2(p.x, p.y)));
    const geo = new T3.ExtrudeGeometry(shape, {
      depth: Math.max(0.04, t - 2 * bev), bevelEnabled: true, bevelThickness: bev,
      bevelSize: bev * 0.9, bevelOffset: -bev * 0.9, bevelSegments: 2, curveSegments: 1, steps: 1
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, bev, 0);
    const pos = geo.attributes.position;
    const col = new Float32Array(pos.count * 3).fill(1);
    const g1 = geo.groups.find(g => g.materialIndex === 1);
    if (g1) {
      // crack faces are lighter and grainier than the faces the mold shaped
      for (let i = g1.start; i < g1.start + g1.count; i++) {
        const p = { x: pos.getX(i), y: -pos.getZ(i) };
        const onEdge = nearOutline ? nearOutline(p, 0.09) : true;
        if (onEdge) { col[i * 3] = 0.9; col[i * 3 + 1] = 0.9; col[i * 3 + 2] = 0.9; }
        else {
          const n = 0.9 + rnd() * 0.25;
          col[i * 3] = 1.25 * n; col[i * 3 + 1] = 1.15 * n; col[i * 3 + 2] = 1.05 * n;
        }
      }
    }
    geo.setAttribute('color', new T3.BufferAttribute(col, 3));
    geo.computeBoundingSphere();
    return geo;
  }

  // The whole slab's top face gets interior vertices (longest-edge bisection, so shared
  // edges split identically) so a press can dent it.
  function subdivideTop(geo, t, L) {
    const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, col = geo.attributes.color;
    const g0 = geo.groups.find(g => g.materialIndex === 0), g1 = geo.groups.find(g => g.materialIndex === 1);
    const P = [], N = [], U = [], C = [];
    const copy = i => { P.push(pos.getX(i), pos.getY(i), pos.getZ(i)); N.push(nor.getX(i), nor.getY(i), nor.getZ(i)); U.push(uv.getX(i), uv.getY(i)); C.push(col.getX(i), col.getY(i), col.getZ(i)); };
    const stack = [];
    for (let i = g0.start; i < g0.start + g0.count; i += 3) {
      if (Math.min(pos.getY(i), pos.getY(i + 1), pos.getY(i + 2)) > t - 1e-3) stack.push([[pos.getX(i), pos.getZ(i)], [pos.getX(i + 1), pos.getZ(i + 1)], [pos.getX(i + 2), pos.getZ(i + 2)]]);
      else { copy(i); copy(i + 1); copy(i + 2); }
    }
    const L2 = L * L;
    let guard = 0;
    while (stack.length && guard++ < 200000) {
      const tri = stack.pop();
      let bi = -1, bl = L2;
      for (let k = 0; k < 3; k++) {
        const a = tri[k], b = tri[(k + 1) % 3];
        const l = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
        if (l > bl) { bl = l; bi = k; }
      }
      if (bi < 0) {
        for (const v of tri) { P.push(v[0], t, v[1]); N.push(0, 1, 0); U.push(v[0], -v[1]); C.push(1, 1, 1); }
        continue;
      }
      const a = tri[bi], b = tri[(bi + 1) % 3], c = tri[(bi + 2) % 3];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      stack.push([a, m, c], [m, b, c]);
    }
    const capCount = P.length / 3;
    for (let i = g1.start; i < g1.start + g1.count; i++) copy(i);
    const out = new T3.BufferGeometry();
    out.setAttribute('position', new T3.Float32BufferAttribute(P, 3));
    out.setAttribute('normal', new T3.Float32BufferAttribute(N, 3));
    out.setAttribute('uv', new T3.Float32BufferAttribute(U, 2));
    out.setAttribute('color', new T3.Float32BufferAttribute(C, 3));
    out.addGroup(0, capCount, 0);
    out.addGroup(capCount, P.length / 3 - capCount, 1);
    out.computeBoundingSphere();
    geo.dispose();
    return out;
  }

  function patchPress(mat, U) {
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.uPress = U.uPress; sh.uniforms.uDepth = U.uDepth; sh.uniforms.uRad = U.uRad; sh.uniforms.uSoft = U.uSoft;
      sh.vertexShader = 'uniform vec3 uPress; uniform float uDepth; uniform float uRad; uniform float uSoft;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', [
          '#include <begin_vertex>',
          '{',
          '  vec2 dd = transformed.xz - uPress.xz;',
          '  float r = length(dd);',
          '  float f = exp(-(r * r) / (uRad * uRad));',
          '  float topW = clamp(transformed.y / max(uPress.y, 0.01), 0.0, 1.0);',
          '  transformed.y -= uDepth * f * (0.25 + 0.75 * topW);',
          '  float ring = exp(-pow(r - uRad * 1.45, 2.0) / (uRad * uRad * 0.35));',
          '  transformed.y += uDepth * uSoft * 0.32 * ring * topW;',
          '}'
        ].join('\n'));
    };
    const nrm = [
      '#include <beginnormal_vertex>',
      '{',
      '  vec2 dd = position.xz - uPress.xz;',
      '  float r = max(length(dd), 1e-4);',
      '  float R = uRad;',
      '  float f = exp(-(r * r) / (R * R));',
      '  float ring = exp(-pow(r - R * 1.45, 2.0) / (R * R * 0.35));',
      '  float topW = clamp(position.y / max(uPress.y, 0.01), 0.0, 1.0);',
      '  float dfr = -2.0 * r / (R * R) * f;',
      '  float drr = -2.0 * (r - R * 1.45) / (R * R * 0.35) * ring;',
      '  float dh = -uDepth * dfr * (0.25 + 0.75 * topW) + uDepth * uSoft * 0.32 * drr * topW;',
      '  vec2 gr = dh * dd / r;',
      '  if (objectNormal.y > 0.5) objectNormal = normalize(vec3(-gr.x, 1.0, -gr.y));',
      '}'
    ].join('\n');
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = function (sh) { prev(sh); sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', nrm); };
    mat.customProgramCacheKey = function () { return 'press'; };
  }
  function pressOffset(U, x, z, y) {
    const dx = x - U.uPress.value.x, dz = z - U.uPress.value.z;
    const r = Math.hypot(dx, dz), R = U.uRad.value;
    const f = Math.exp(-(r * r) / (R * R));
    const ring = Math.exp(-Math.pow(r - R * 1.45, 2) / (R * R * 0.35));
    const topW = Math.max(0, Math.min(1, y / Math.max(U.uPress.value.y, 0.01)));
    return -U.uDepth.value * f * (0.25 + 0.75 * topW) + U.uDepth.value * U.uSoft.value * 0.32 * ring * topW;
  }

  class Choco {
    constructor(world, shape, opts) {
      this.world = world;
      this.shape = shape;
      this.idx = opts.idx;
      this.seed = opts.seed;
      this.rnd = G.rng(opts.seed);
      this.area = Math.abs(G.area(shape));
      this.b = G.bounds(shape);
      this.center = G.centroid(shape);
      this.group = new T3.Group();
      this.group.position.y = W.MAT_TOP;
      world.scene.add(this.group);
      const margin = 1.2;
      this.S = Math.max(this.b.w, this.b.h) + margin * 2;
      this.u0 = this.b.cx - this.S / 2; this.v0 = this.b.cy - this.S / 2;
      this.TN = this.S > 18 ? 1024 : 512;
      this.colorCanvas = W.canvas(this.TN, this.TN);
      this.cg = this.colorCanvas.getContext('2d');
      this.baseCanvas = W.canvas(this.TN, this.TN);
      this.bumpCanvas = W.canvas(this.TN >> 1, this.TN >> 1);
      this.bg = this.bumpCanvas.getContext('2d');
      this.bg.fillStyle = '#000'; this.bg.fillRect(0, 0, this.TN >> 1, this.TN >> 1);
      this.colorTex = W.tex(this.colorCanvas);
      this.bumpTex = W.tex(this.bumpCanvas, false);
      for (const t of [this.colorTex, this.bumpTex]) { t.repeat.set(1 / this.S, 1 / this.S); t.offset.set(-this.u0 / this.S, -this.v0 / this.S); }
      this.nearOutline = segHash(shape, 0.5);
      // fluid grid
      const GN = Math.max(40, Math.min(96, Math.round(this.S / 0.3)));
      this.GN = GN; this.cell = this.S / GN;
      this.inside = new Uint8Array(GN * GN);
      this.strict = new Uint8Array(GN * GN);
      this.D = new Float32Array(GN * GN).fill(1e9);
      this.mound = new Float32Array(GN * GN);
      const wide = G.largest(G.offset(shape, 0.25)) || shape;
      let nStrict = 0, nIn = 0;
      for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
        const p = { x: this.u0 + (i + 0.5) * this.cell, y: this.v0 + (j + 0.5) * this.cell };
        const k = j * GN + i;
        if (G.pointIn(wide, p)) { this.inside[k] = 1; nIn++; }
        if (G.pointIn(shape, p)) { this.strict[k] = 1; nStrict++; }
      }
      this.nIn = nIn; this.nStrict = nStrict;
      this.front = 0;
      this.volume = 0; this.thickness = 0; this.coverage = 0; this.reachedArea = 0; this.meanLevel = 0;
      this.levelData = new Uint8Array(GN * GN * 4);
      this.levelTex = new T3.DataTexture(this.levelData, GN, GN, T3.RGBAFormat);
      this.levelTex.magFilter = T3.LinearFilter; this.levelTex.minFilter = T3.LinearFilter;
      this.levelTex.repeat.set(1 / this.S, 1 / this.S); this.levelTex.offset.set(-this.u0 / this.S, -this.v0 / this.S);
      this.levelTex.needsUpdate = true;
      this.baseColor = null; this.colorsUsed = [];
      this.lastPourCell = -1;
      this.toppings = [];
      this.falling = [];
      this.systems = [];
      this.hibi = 0;
      this.state = 'MOLD';
      this.U = { uPress: { value: new T3.Vector3() }, uDepth: { value: 0 }, uRad: { value: 1.2 }, uSoft: { value: 0 } };
    }

    // ---------- coordinates ----------
    px(u) { return (u - this.u0) / this.S * this.TN; }
    py(v) { return (1 - (v - this.v0) / this.S) * this.TN; }
    cellOf(u, v) {
      const i = Math.floor((u - this.u0) / this.cell), j = Math.floor((v - this.v0) / this.cell);
      if (i < 0 || j < 0 || i >= this.GN || j >= this.GN) return -1;
      return j * this.GN + i;
    }
    contains(u, v) { return G.pointIn(this.shape, { x: u, y: v }); }

    // ---------- mold ----------
    buildMold(stage) {
      const outer = G.largest(G.offset(this.shape, 0.8));
      const inner = G.offset(this.shape, -0.12);
      const s = new T3.Shape(outer.map(p => new T3.Vector2(p.x, p.y)));
      for (const h of inner) s.holes.push(new T3.Path(h.map(p => new T3.Vector2(p.x, p.y))));
      const geo = new T3.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.24, bevelOffset: -0.24, bevelSegments: 3, curveSegments: 1 });
      geo.rotateX(-Math.PI / 2); geo.translate(0, 0.28, 0);
      const cols = [0x9fd9c8, 0xf3b2c4, 0xb9c8f2];
      this.moldMat = new T3.MeshPhysicalMaterial({ color: cols[stage - 1] || cols[0], roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: new T3.Color(0xffffff) });
      this.mold = new T3.Mesh(geo, this.moldMat);
      this.mold.castShadow = true; this.mold.receiveShadow = true;
      this.mold.scale.y = 0.02;
      this.group.add(this.mold);
      this.moldRise = 0;
    }

    // ---------- liquid ----------
    buildLiquid() {
      const GN = this.GN, S = this.S;
      const geo = new T3.PlaneGeometry(S, S, GN - 1, GN - 1);
      geo.rotateX(-Math.PI / 2);
      geo.translate(this.u0 + S / 2, 0, -(this.v0 + S / 2));
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), -pos.getZ(i));
      this.liquidMat = new T3.MeshPhysicalMaterial({ map: this.colorTex, alphaMap: this.levelTex, alphaTest: 0.5, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, bumpMap: this.bumpTex, bumpScale: 1.2 });
      this.liquid = new T3.Mesh(geo, this.liquidMat);
      this.liquid.receiveShadow = true;
      this.group.add(this.liquid);
    }
    levelAt(u, v) {
      const k = this.cellOf(u, v);
      if (k < 0 || this.D[k] > this.front) return 0;
      return this.meanLevel + this.mound[k];
    }

    // Pours one frame of chocolate at (u,v). Returns 'in', 'out' or 'full'.
    pourAt(u, v, colorIdx, dt) {
      const k = this.cellOf(u, v);
      if (k < 0 || !this.inside[k]) return 'out';
      const thick = this.volume / this.area;
      if (thick >= 1.85) return 'full';
      const add = this.area * 0.34 * dt;
      this.volume += add;
      const cc = W.CHOCO_COLORS[colorIdx];
      if (!this.baseColor) {
        this.baseColor = cc;
        this.cg.fillStyle = cc.top; this.cg.fillRect(0, 0, this.TN, this.TN);
        this.colorTex.needsUpdate = true;
      }
      if (this.colorsUsed.indexOf(colorIdx) < 0) this.colorsUsed.push(colorIdx);
      // spreading front: geodesic distance from every spot where the stream has landed
      if (k !== this.lastPourCell && this.D[k] > this.front) this.flood(k);
      this.lastPourCell = k;
      // mound under the stream
      const GN = this.GN, ci = k % GN, cj = (k / GN) | 0, R = Math.ceil(1.4 / this.cell);
      for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
        const i = ci + di, j = cj + dj;
        if (i < 0 || j < 0 || i >= GN || j >= GN) continue;
        const q = j * GN + i;
        if (!this.inside[q]) continue;
        const r2 = (di * di + dj * dj) * this.cell * this.cell;
        this.mound[q] = Math.min(0.45, this.mound[q] + dt * 0.9 * Math.exp(-r2 / 0.9));
      }
      // marbling: a second colour blooms where it is poured
      if (cc !== this.baseColor || this.colorsUsed.length > 1) {
        const g = this.cg, x = this.px(u), y = this.py(v);
        const r = (0.6 + this.rnd() * 0.9) / this.S * this.TN;
        const grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, cc.top); grd.addColorStop(0.7, cc.top); grd.addColorStop(1, cc.top + '00');
        g.fillStyle = grd; g.beginPath(); g.arc(x + (this.rnd() - 0.5) * r, y + (this.rnd() - 0.5) * r, r, 0, 7); g.fill();
        this.colorTex.needsUpdate = true;
      }
      return 'in';
    }
    flood(src) {
      const GN = this.GN, D = this.D, c = this.cell;
      D[src] = Math.min(D[src], this.front);
      // simple Dijkstra-like relaxation with a FIFO (8-neighbour, costs 1 and √2)
      const q = [src]; let head = 0;
      const nb = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
      while (head < q.length) {
        const k = q[head++];
        const i = k % GN, j = (k / GN) | 0, dk = D[k];
        for (const [di, dj, w] of nb) {
          const ii = i + di, jj = j + dj;
          if (ii < 0 || jj < 0 || ii >= GN || jj >= GN) continue;
          const n = jj * GN + ii;
          if (!this.inside[n]) continue;
          const nd = dk + w * c;
          if (nd < D[n] - 1e-4) { D[n] = nd; q.push(n); }
        }
        if (q.length > 400000) break;
      }
    }
    stepFluid(dt, pouring) {
      if (this.volume <= 0) return;
      // the film cannot get thinner than 0.3 cm: that limits how far the front may run
      const maxArea = this.volume / 0.3;
      const cellA = this.cell * this.cell;
      const want = this.front + dt * 7.5;
      let reached = 0, reachedStrict = 0;
      const GN2 = this.GN * this.GN;
      // binary search for the largest front ≤ want whose area ≤ maxArea
      let lo = this.front, hi = want;
      const areaAt = f => { let n = 0; for (let k = 0; k < GN2; k++) if (this.D[k] <= f) n++; return n * cellA; };
      if (areaAt(hi) <= maxArea) lo = hi;
      else for (let it = 0; it < 8; it++) { const mid = (lo + hi) / 2; if (areaAt(mid) <= maxArea) lo = mid; else hi = mid; }
      this.front = lo;
      for (let k = 0; k < GN2; k++) {
        if (this.D[k] <= this.front) { reached++; if (this.strict[k]) reachedStrict++; }
        this.mound[k] *= Math.exp(-dt / 0.7);
      }
      this.reachedArea = Math.max(cellA, reached * cellA);
      this.meanLevel = Math.min(1.9, this.volume / this.reachedArea);
      this.coverage = this.nStrict ? reachedStrict / this.nStrict : 0;
      this.thickness = this.volume / this.area;
      // alpha: smooth iso-line at the front
      const ld = this.levelData;
      for (let k = 0; k < GN2; k++) {
        let a = 0;
        if (this.inside[k] && this.D[k] < 1e8) a = Math.max(0, Math.min(1, (this.front - this.D[k]) / this.cell * 0.5 + 0.5));
        const v = (a * 255) | 0;
        ld[k * 4] = ld[k * 4 + 1] = ld[k * 4 + 2] = ld[k * 4 + 3] = v;
      }
      this.levelTex.needsUpdate = true;
      // surface heights
      const pos = this.liquid.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i), v = -pos.getZ(i);
        const k = this.cellOf(Math.min(u, this.u0 + this.S - 1e-3), Math.min(v, this.v0 + this.S - 1e-3));
        let y = 0;
        if (k >= 0 && this.D[k] <= this.front + this.cell) y = this.meanLevel + this.mound[k];
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
      this.liquid.geometry.computeVertexNormals();
      for (const tp of this.toppings) tp.mesh.position.y += ((this.levelAt(tp.u, tp.v) || this.meanLevel) + tp.lift - tp.mesh.position.y) * Math.min(1, dt * 6);
    }

    // ---------- toppings ----------
    dropTopping(mesh, u, v, kind, extra) {
      const y = (this.levelAt(u, v) || this.meanLevel);
      const lift = kind === 'spr' ? 0.06 : kind === 'crumb' ? 0.05 : 0.04;
      mesh.position.set(u, y + 4 + this.rnd() * 1.5, -v);
      this.group.add(mesh);
      const tp = Object.assign({ mesh, u, v, kind, lift, sharp: false }, extra || {});
      this.toppings.push(tp);
      this.falling.push({ tp, vy: 0, target: y + lift });
      return tp;
    }
    addSprinkles(u, v, n) {
      let added = 0;
      for (let i = 0; i < n; i++) {
        if (this.toppings.length >= 140) break;
        const a = this.rnd() * 6.28, r = Math.sqrt(this.rnd()) * 0.9;
        const uu = u + Math.cos(a) * r, vv = v + Math.sin(a) * r;
        if (!this.contains(uu, vv)) continue;
        const ci = Math.floor(this.rnd() * W.sprinkleMats.length);
        const m = new T3.Mesh(W.sprinkleGeo, W.sprinkleMats[ci]);
        m.rotation.set(0, this.rnd() * Math.PI, Math.PI / 2);
        m.castShadow = false;
        this.dropTopping(m, uu, vv, 'spr', { color: W.SPRINKLE_COLORS[ci] });
        added++;
      }
      return added;
    }
    addShard(u, v, mini) {
      if (!this.contains(u, v)) return null;
      const geo = new T3.ExtrudeGeometry(new T3.Shape(mini.pts.map(p => new T3.Vector2(p.x, p.y))), { depth: 0.18, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 1, curveSegments: 1 });
      geo.rotateX(-Math.PI / 2);
      const m = new T3.Mesh(geo, new T3.MeshPhysicalMaterial({ color: mini.color, roughness: 0.25, clearcoat: 0.8 }));
      m.rotation.y = this.rnd() * 6.28;
      m.castShadow = true;
      return this.dropTopping(m, u, v, 'shard', { sharp: mini.sharp, color: mini.color, mini });
    }
    addCrumbs(u, v, n, color) {
      let added = 0;
      for (let i = 0; i < n; i++) {
        const a = this.rnd() * 6.28, r = Math.sqrt(this.rnd()) * 1.1;
        const uu = u + Math.cos(a) * r, vv = v + Math.sin(a) * r;
        if (!this.contains(uu, vv)) continue;
        const m = new T3.Mesh(Choco.crumbGeo, Choco.crumbMat(color));
        const s = 0.6 + this.rnd() * 0.9; m.scale.set(s, s * 0.6, s);
        m.rotation.set(this.rnd() * 3, this.rnd() * 3, this.rnd() * 3);
        this.dropTopping(m, uu, vv, 'crumb', { color });
        added++;
      }
      return added;
    }
    penLine(u1, v1, u2, v2) {
      const w = 0.42 / this.S * this.TN;
      for (const [g, scale, col] of [[this.cg, 1, '#f7ead6'], [this.bg, 0.5, '#ffffff']]) {
        g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
        g.lineWidth = w * scale;
        g.beginPath(); g.moveTo(this.px(u1) * scale, this.py(v1) * scale); g.lineTo(this.px(u2) * scale, this.py(v2) * scale); g.stroke();
      }
      this.colorTex.needsUpdate = true; this.bumpTex.needsUpdate = true;
    }
    updateFalling(dt) {
      for (let i = this.falling.length - 1; i >= 0; i--) {
        const f = this.falling[i];
        f.vy -= 120 * dt;
        f.tp.mesh.position.y += f.vy * dt;
        if (f.tp.mesh.position.y <= f.target) { f.tp.mesh.position.y = f.target; this.falling.splice(i, 1); }
      }
    }

    // ---------- chilling ----------
    // T is the temperature at the moment the player lifted the dome.
    solidify(T) {
      this.T = T;
      this.temper = T > 22 ? 'SOFT' : T > 6 ? 'TEMPERED' : 'FROZEN';
      this.thickness = Math.max(0.35, Math.min(1.9, this.volume / this.area));
      const t = this.thickness;
      if (this.temper === 'FROZEN') {
        const g = this.cg, rnd = G.rng(this.seed + 99);
        for (let i = 0; i < 900; i++) {
          g.fillStyle = `rgba(245,235,225,${0.05 + rnd() * 0.12})`;
          g.beginPath(); g.arc(rnd() * this.TN, rnd() * this.TN, 1 + rnd() * this.TN / 120, 0, 7); g.fill();
        }
      }
      const bg = this.baseCanvas.getContext('2d'); bg.drawImage(this.colorCanvas, 0, 0);
      this.colorTex.needsUpdate = true;
      const rough = { SOFT: 0.07, TEMPERED: 0.24, FROZEN: 0.62 }[this.temper];
      const coat = { SOFT: 1, TEMPERED: 0.55, FROZEN: 0.0 }[this.temper];
      this.topMat = new T3.MeshPhysicalMaterial({ map: this.colorTex, bumpMap: this.bumpTex, bumpScale: 1.4, roughness: rough, clearcoat: coat, clearcoatRoughness: 0.12 });
      const bc = this.baseColor || W.CHOCO_COLORS[0];
      this.sideMat = new T3.MeshStandardMaterial({ color: bc.side, vertexColors: true, roughness: this.temper === 'SOFT' ? 0.2 : 0.55 });
      patchPress(this.topMat, this.U); patchPress(this.sideMat, this.U);
      this.U.uPress.value.y = t;
      this.U.uSoft.value = this.temper === 'SOFT' ? 1 : 0;
      this.slab = new T3.Mesh(subdivideTop(slabGeometry(this.shape, t, null, this.rnd), t, Math.max(0.45, Math.sqrt(this.area) * 0.05)), [this.topMat, this.sideMat]);
      this.slab.castShadow = true; this.slab.receiveShadow = true;
      this.group.add(this.slab);
      this.liquid.visible = false;
      for (const tp of this.toppings) { tp.mesh.position.y = t + tp.lift - 0.02; tp.baseY = tp.mesh.position.y; }
      this.falling.length = 0;
      this.state = 'SET';
    }
    unmoldStep(dt) {
      if (!this.mold) return true;
      this.unmoldT = (this.unmoldT || 0) + dt;
      const k = Math.min(1, this.unmoldT / 0.6);
      this.mold.position.y = k * k * 9;
      this.moldMat.transparent = true; this.moldMat.opacity = 1 - k;
      if (k >= 1) { this.group.remove(this.mold); this.mold.geometry.dispose(); this.mold = null; return true; }
      return false;
    }

    // ---------- pressing ----------
    crackOpts(sys) {
      const t = this.thickness;
      let maxRays = Math.max(3, Math.min(6, Math.round(5 - (t - 1) * 2)));
      let ratio = 1.5;
      if (this.temper === 'FROZEN') { maxRays = Math.min(7, maxRays + 1); ratio = 2.1; }
      const attractors = this.toppings.filter(tp => tp.kind === 'shard' && tp.sharp).map(tp => ({ x: tp.u, y: tp.v }));
      return { maxRays, ratio, attractors, rough: Math.max(0.12, Math.min(0.42, 0.035 * Math.sqrt(this.area))), seed: this.seed * 31 + this.systems.length * 7 + (sys || 0) };
    }
    // thresholds in units of screen height
    thresholds() {
      const kt = Math.pow(Math.max(0.5, Math.min(1.8, this.thickness)), 0.7);
      const d1 = 0.06 * kt;
      let d2 = 0.3 * kt;
      if (this.temper === 'FROZEN') d2 *= 0.55;
      return { d1, d2 };
    }
    beginPress(u, v) {
      this.pressP = { x: u, y: v };
      // a light press leaves one hairline through the point; a real push opens the full star of cracks
      this.pressSys = this.temper === 'SOFT' ? null : G.crackSystem(this.shape, this.pressP, this.crackOpts(1));
      this.lineSys = this.temper === 'SOFT' ? null : G.crackSystem(this.shape, this.pressP, Object.assign(this.crackOpts(1), { maxRays: 2, attractors: [] }));
      this.U.uPress.value.set(u, this.thickness, -v);
      this.U.uRad.value = this.temper === 'SOFT' ? 2.1 + Math.sqrt(this.area) * 0.06 : 1.1 + this.thickness * 0.4;
      this.pressD = 0;
    }
    updatePress(d) {
      this.pressD = d;
      const th = this.thresholds();
      if (this.temper === 'SOFT') {
        this.U.uDepth.value = Math.min(this.thickness * 0.75, d * 9);
      } else {
        this.U.uDepth.value = Math.min(0.18, d * 1.2) * Math.min(1, this.thickness);
        const f = Math.min(1, (d + (this.hibi ? 0.03 : 0)) / th.d1);
        const list = [{ sys: this.lineSys, f: Math.pow(f, 0.8) }];
        if (d >= th.d1) list.push({ sys: this.pressSys, f: Math.min(1, 0.6 + (d - th.d1) / (th.d2 - th.d1)) });
        this.drawCracks(list);
      }
      this.sinkToppings();
    }
    sinkToppings() {
      for (const tp of this.toppings) {
        if (tp.baseY == null) continue;
        tp.mesh.position.y = tp.baseY + pressOffset(this.U, tp.u, -tp.v, this.thickness);
      }
    }
    drawCracks(extra) {
      const g = this.cg;
      g.drawImage(this.baseCanvas, 0, 0);
      g.save();
      g.beginPath();
      this.shape.forEach((p, i) => { const x = this.px(p.x), y = this.py(p.y); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.closePath(); g.clip();
      const list = this.systems.map(s => ({ sys: s, f: 1 })).concat(extra || []);
      const w = Math.max(2.2, 0.11 / this.S * this.TN);
      for (const { sys, f } of list) {
        for (const ray of sys.rays) {
          const n = ray.pts.length - 2;
          const maxS = (ray.len + 0.6) * f;
          const jag = sys.maxL + 1.5;
          const draw = (dx, dy, style, lw) => {
            g.strokeStyle = style; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
            g.beginPath();
            for (let i = 0; i <= n; i++) {
              const s = i / n * jag;
              if (s > maxS) break;
              const p = ray.pts[i];
              const x = this.px(p.x) + dx, y = this.py(p.y) + dy;
              i ? g.lineTo(x, y) : g.moveTo(x, y);
            }
            g.stroke();
          };
          draw(1.2, 1.2, 'rgba(255,236,214,0.75)', w * 1.1);
          draw(0, 0, 'rgba(14,6,3,0.92)', w);
        }
      }
      g.restore();
      this.colorTex.needsUpdate = true;
    }
    // Commits a press. Returns the state id it decides.
    endPress(d) {
      const res = Choco.classifyPress(d, this.hibi, this.temper, this.thickness);
      this.lastPress = { d, res, P: this.pressP };
      if (res === 'GUNYARI') {
        this.U.uDepth.value = Math.min(this.thickness * 0.75, Math.max(d * 9, this.thickness * 0.35));
        this.sinkToppings();
        this.state = 'GUNYARI';
      } else if (res === 'HIBI') {
        this.pressSys = this.lineSys;
        this.systems.push(this.pressSys);
        this.hibi++;
        this.U.uDepth.value = 0; this.sinkToppings();
        this.drawCracks([]);
        this.state = 'HIBI';
      } else {
        // the third light tap joins the hairlines; a real push uses its full crack star
        if (d < this.thresholds().d1) this.pressSys = this.lineSys;
        this.systems.push(this.pressSys);
        this.U.uDepth.value = 0;
        this.drawCracks([]);
        this.breakInto(res);
        this.state = res;
      }
      return res;
    }
    breakInto(mode) {
      const rnd = G.rng(this.seed * 13 + 5);
      let polys = G.fragment(this.shape, this.systems);
      if (mode === 'KONAGONA') polys = G.crumble(polys, rnd, Math.max(0.8, this.area / 40), 64);
      polys = polys.filter(p => Math.abs(G.area(p)) > 0.05);
      const P = this.lastPress.P;
      this.frags = polys.map(poly => {
        const c = G.centroid(poly);
        const geo = slabGeometry(poly, this.thickness, this.nearOutline, rnd);
        geo.translate(-c.x, 0, c.y);
        const mesh = new T3.Mesh(geo, [this.topMat, this.sideMat]);
        mesh.position.set(c.x, 0, -c.y);
        mesh.castShadow = true; mesh.receiveShadow = true;
        this.group.add(mesh);
        let dx = c.x - P.x, dy = c.y - P.y; const dl = Math.hypot(dx, dy);
        if (dl < 1e-3) { const a = rnd() * 6.28; dx = Math.cos(a); dy = Math.sin(a); } else { dx /= dl; dy /= dl; }
        const A = Math.abs(G.area(poly));
        const far = mode === 'KONAGONA' ? 1.2 + rnd() * 3.5 : 0.35 + rnd() * 0.6 + Math.min(0.8, 3 / Math.max(1, A));
        return {
          mesh, poly, c, area: A, compact: G.compactness(poly), dir: { x: dx, y: dy }, far,
          hop: mode === 'KONAGONA' ? 1 + rnd() * 2.5 : 0.25 + rnd() * 0.3,
          tilt: (rnd() - 0.5) * (mode === 'KONAGONA' ? 2.4 : 0.22), spin: (rnd() - 0.5) * (mode === 'KONAGONA' ? 3 : 0.3),
          t: 0, dur: mode === 'KONAGONA' ? 0.7 + rnd() * 0.3 : 0.38 + rnd() * 0.1
        };
      });
      this.frags.forEach(f => { f.corner = G.minCorner(f.poly); f.sharp = f.corner < 1.2 || f.compact < 0.5; });
      // toppings follow the piece they sit on
      for (const tp of this.toppings) {
        let host = this.frags.find(f => G.pointIn(f.poly, { x: tp.u, y: tp.v }));
        if (!host) {
          let best = Infinity;
          for (const f of this.frags) { const d = Math.hypot(f.c.x - tp.u, f.c.y - tp.v); if (d < best) { best = d; host = f; } }
        }
        if (host) {
          tp.mesh.position.set(tp.u - host.c.x, this.thickness + tp.lift - 0.02, -(tp.v - host.c.y));
          host.mesh.add(tp.mesh);
          tp.host = host;
        }
      }
      if (this.slab) { this.group.remove(this.slab); this.slab.geometry.dispose(); this.slab = null; }
    }
    updateFrags(dt) {
      if (!this.frags) return;
      for (const f of this.frags) {
        if (f.t >= f.dur || f.flying) continue;
        f.t = Math.min(f.dur, f.t + dt);
        const k = f.t / f.dur, e = 1 - Math.pow(1 - k, 3);
        f.mesh.position.x = f.c.x + f.dir.x * f.far * e;
        f.mesh.position.z = -(f.c.y + f.dir.y * f.far * e);
        f.mesh.position.y = Math.sin(Math.PI * k) * f.hop;
        // tilt about the axis across the push direction
        f.mesh.rotation.set(f.dir.y * f.tilt * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0), f.spin * e, -f.dir.x * f.tilt * Math.sin(Math.PI * k));
        if (k >= 1) { f.mesh.position.y = 0; f.mesh.rotation.x = 0; f.mesh.rotation.z = 0; }
      }
    }

    // Fragment silhouettes become the next chocolate's decorations.
    harvest() {
      if (!this.frags || this.state === 'GUNYARI') return { kind: this.state, minis: [], crumbs: 0, color: (this.baseColor || W.CHOCO_COLORS[0]).hex };
      const color = (this.baseColor || W.CHOCO_COLORS[0]).hex;
      if (this.state === 'KONAGONA') return { kind: 'KONAGONA', minis: [], crumbs: 36, color };
      const list = this.frags.slice().sort((a, b) => b.area - a.area).slice(0, 10);
      const minis = list.map(f => ({ pts: G.miniature(f.poly, 1.9), sharp: f.sharp, color, compact: f.compact }));
      return { kind: 'PAKI', minis, crumbs: 0, color };
    }

    dispose() {
      this.world.scene.remove(this.group);
      this.group.traverse(o => { if (o.geometry && o.geometry !== W.sprinkleGeo && o.geometry !== Choco.crumbGeo) o.geometry.dispose(); });
      this.colorTex.dispose(); this.bumpTex.dispose(); this.levelTex.dispose();
    }
  }

  // The rule every press goes through.
  // d: push depth as a fraction of the screen height, h: earlier hairline presses,
  // temper: SOFT | TEMPERED | FROZEN, t: thickness in cm.
  Choco.classifyPress = function (d, h, temper, t) {
    if (temper === 'SOFT') return 'GUNYARI';
    const kt = Math.pow(Math.max(0.5, Math.min(1.8, t)), 0.7);
    const d1 = 0.06 * kt;
    const d2 = 0.3 * kt * (temper === 'FROZEN' ? 0.55 : 1);
    if (d >= d2) return 'KONAGONA';
    if (d >= d1 || h >= 2) return 'PAKI';
    return 'HIBI';
  };
  Choco.crumbGeo = new T3.DodecahedronGeometry(0.22, 0);
  const crumbMats = {};
  Choco.crumbMat = function (color) {
    if (!crumbMats[color]) crumbMats[color] = new T3.MeshStandardMaterial({ color, roughness: 0.7 });
    return crumbMats[color];
  };
  Choco.slabGeometry = slabGeometry;
  Choco.pressOffset = pressOffset;
  window.Choco = Choco;
})();
