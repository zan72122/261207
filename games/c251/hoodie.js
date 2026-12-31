// hoodie.js — one hoodie as real meshes: body, sleeves, pocket, a deformable hood with its drawstring tunnel,
// two eyelets and two tube strings whose shape follows the exposed lengths that play.js owns.
(function () {
  'use strict';
  const V3 = THREE.Vector3;
  const TAU = Math.PI * 2;
  const H = (window.H = {});
  const { mat, mesh } = W;

  const SIZES = (H.SIZES = {
    S: {
      profile: [[0.0, 0.4], [0.25, 0.4], [0.262, 0.43], [0.27, 0.6], [0.272, 0.78], [0.258, 0.9], [0.222, 0.972], [0.15, 1.02], [0.1, 1.05]],
      xs: 1.12, hc: [0, 1.245, 0.06], rh: 0.29, alpha: 0.95, eyeU: 0.42, rimR: 0.02,
      sleeveLen: 0.43, sleeveR: 0.074, strR: 0.0105, tol: 0.085,
      pocket: [0.49, 0.66], hem: 0.4, sleeveOff: [0, 0],
      cam: { dist: 2.3, y: 1.0 },
    },
    B: {
      profile: [[0.0, 0.27], [0.32, 0.27], [0.333, 0.31], [0.342, 0.52], [0.342, 0.76], [0.32, 0.89], [0.27, 0.965], [0.18, 1.02], [0.12, 1.06]],
      xs: 1.12, hc: [0, 1.255, 0.1], rh: 0.355, alpha: 0.88, eyeU: 0.5, rimR: 0.025,
      sleeveLen: 0.56, sleeveR: 0.1, strR: 0.0135, tol: 0.11,
      pocket: [0.36, 0.57], hem: 0.27, sleeveOff: [0.07, -0.04],
      cam: { dist: 2.8, y: 0.95 },
    },
  });
  const NU = 48, NV = 16, NS = 40;
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function profileR(sz, y) {
    const p = sz.profile;
    if (y <= p[1][1]) return p[1][0];
    for (let i = 1; i < p.length - 1; i++) {
      const [r0, y0] = p[i], [r1, y1] = p[i + 1];
      if (y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
    }
    return 0;
  }
  function surfaceZ(sz, y) {
    if (y < sz.hem - 0.005) return profileR(sz, sz.hem) + 0.006;
    const bulge = 0.024 * smooth(sz.pocket[0] - 0.02, sz.pocket[0] + 0.02, y) * (1 - smooth(sz.pocket[1] - 0.02, sz.pocket[1] + 0.02, y));
    return profileR(sz, y) + bulge;
  }
  H.surfaceZ = surfaceZ;

  function resample(pts, n) {
    const d = [0];
    for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = d[d.length - 1];
    const out = [];
    if (total < 1e-6) { for (let i = 0; i < n; i++) out.push(pts[0].clone()); return out; }
    let k = 1;
    for (let i = 0; i < n; i++) {
      const s = (total * i) / (n - 1);
      while (k < pts.length - 1 && d[k] < s) k++;
      const t = (s - d[k - 1]) / Math.max(1e-9, d[k] - d[k - 1]);
      out.push(pts[k - 1].clone().lerp(pts[k], Math.min(1, Math.max(0, t))));
    }
    return out;
  }

  class Hoodie {
    constructor(spec, index) {
      this.spec = spec; this.index = index;
      const sz = (this.sz = SIZES[spec.size]);
      this.hc = new V3(...sz.hc);
      this.group = new THREE.Group();
      this.bodyMat = mat(spec.body, { roughness: 0.92, side: THREE.DoubleSide });
      const darker = new THREE.Color(spec.body).multiplyScalar(0.82);
      this.ribMat = mat(darker, { roughness: 0.95 });
      this.liningMat = mat(spec.lining, { roughness: 0.95, side: THREE.BackSide });
      this.outerMat = mat(spec.body, { roughness: 0.92, side: THREE.FrontSide });
      this.strMat = mat(spec.str, { roughness: 0.7 });
      this.tipMat = mat(0xe9e4da, { roughness: 0.35, metalness: 0.3 });

      // torso
      const prof = sz.profile.map(([r, y]) => new THREE.Vector2(r, y));
      const torso = mesh(new THREE.LatheGeometry(prof, 44), this.bodyMat, this.group);
      torso.scale.x = sz.xs;
      const hemR = profileR(sz, sz.hem) * 1.015;
      const hem = mesh(new THREE.CylinderGeometry(hemR, hemR, 0.055, 44, 1, true), this.ribMat, this.group, 0, sz.hem + 0.027, 0);
      hem.scale.x = sz.xs;
      // kangaroo pocket on the front
      const pm = (sz.pocket[0] + sz.pocket[1]) / 2, ph = sz.pocket[1] - sz.pocket[0];
      const pr = profileR(sz, pm) + 0.012;
      const pocket = mesh(new THREE.CylinderGeometry(pr, pr * 1.01, ph, 24, 1, true, -0.78, 1.56), mat(spec.body, { roughness: 0.95, side: THREE.DoubleSide }), this.group, 0, pm, 0);
      pocket.scale.x = sz.xs;
      [-1, 1].forEach((s) => {
        const slit = mesh(new THREE.BoxGeometry(0.014, ph * 0.9, 0.012), this.ribMat, this.group, s * Math.sin(0.7) * pr * sz.xs, pm, Math.cos(0.7) * pr + 0.004);
        slit.rotation.y = s * 0.7; slit.rotation.z = s * 0.35;
      });

      // sleeves (attached to the child's arms when worn)
      this.sleeves = [-1, 1].map((s) => {
        const g = new THREE.Group();
        g.position.set(s * sz.sleeveOff[0], sz.sleeveOff[1], 0);
        mesh(new THREE.CylinderGeometry(sz.sleeveR * 0.92, sz.sleeveR, sz.sleeveLen, 18), this.bodyMat, g, 0, -sz.sleeveLen / 2 + 0.02, 0);
        mesh(new THREE.CylinderGeometry(sz.sleeveR * 0.8, sz.sleeveR * 0.84, 0.06, 18), this.ribMat, g, 0, -sz.sleeveLen + 0.0, 0);
        mesh(new THREE.SphereGeometry(sz.sleeveR * 1.02, 16, 10), this.bodyMat, g, 0, 0.01, 0);
        return g;
      });

      // hood
      const n = (NU + 1) * (NV + 1);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const idx = [];
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
        const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
      geo.setIndex(idx);
      this.hoodGeo = geo;
      this.hoodOuter = mesh(geo, this.outerMat, this.group);
      this.hoodInner = mesh(geo, this.liningMat, this.group);
      this.rim = mesh(new THREE.BufferGeometry(), this.ribMat, this.group);
      this.eyeMeshes = {};
      this.eye = { L: new V3(), R: new V3() };
      ['L', 'R'].forEach((s) => {
        const e = mesh(new THREE.TorusGeometry(sz.strR * 1.9, sz.strR * 0.55, 8, 18), W.metal, this.group);
        this.eyeMeshes[s] = e;
      });
      this.lump = mesh(new THREE.SphereGeometry(sz.rimR * 1.5, 12, 8), this.ribMat, this.group);
      this.lump.visible = false;

      // strings
      this.str = {};
      ['L', 'R'].forEach((s) => {
        const m = mesh(new THREE.BufferGeometry(), this.strMat, this.group);
        const tip = mesh(new THREE.CylinderGeometry(sz.strR * 1.25, sz.strR * 1.15, 0.05, 10), this.tipMat, this.group);
        const knot = mesh(new THREE.TorusKnotGeometry(sz.strR * 2.1, sz.strR * 0.95, 40, 6, 2, 3), this.strMat, this.group);
        knot.visible = false;
        this.str[s] = { mesh: m, tip, knot, shownL: 0, from: null, blend: 1, pts: null, gone: false, lostT: 0 };
      });
      this.gL = -1; this.gR = -1;
      this.setGather(spec.gL, spec.gR, true);
    }

    hoodPoint(u, t, gL, gR, out) {
      const sz = this.sz, hc = this.hc;
      const cu = Math.cos(u), su = Math.sin(u);
      const wR = smooth(-0.35, 0.35, cu);
      const g = gL * (1 - wR) + gR * wR;
      const gn = Math.min(1.25, g / 0.45);
      const al = sz.alpha * (1 - 0.52 * gn);
      const v = al + t * (Math.PI - al);
      const k = 1 - t;
      const wr = Math.sin(u * 11 + 1.3) * 0.6 + Math.sin(u * 23 + 0.4) * 0.4 + Math.sin(t * 9 + u * 5) * 0.25;
      let rad = sz.rh * (1 + gn * (0.09 * k * k * wr + 0.05 * k));
      const sv = Math.sin(v), cv = Math.cos(v);
      rad *= 1 + 0.1 * Math.max(0, -cv) * Math.max(0, su);
      return out.set(hc.x + rad * sv * cu, hc.y + rad * sv * su * 1.06, hc.z + rad * cv);
    }

    setGather(gL, gR, force) {
      if (!force && Math.abs(gL - this.gL) < 1e-4 && Math.abs(gR - this.gR) < 1e-4) return;
      this.gL = gL; this.gR = gR;
      const pos = this.hoodGeo.attributes.position;
      const p = new V3();
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const u = Math.PI / 2 + (i / NU) * TAU;
        this.hoodPoint(u, j / NV, gL, gR, p);
        pos.setXYZ(j * (NU + 1) + i, p.x, p.y, p.z);
      }
      pos.needsUpdate = true;
      this.hoodGeo.computeVertexNormals();
      this.hoodGeo.computeBoundingSphere();
      // drawstring tunnel along the rim
      const rp = [];
      for (let i = 0; i < 72; i++) {
        const u = (i / 72) * TAU;
        const q = this.hoodPoint(u, 0, gL, gR, new V3());
        const d = q.clone().sub(this.hc).normalize();
        rp.push(q.addScaledVector(d, this.sz.rimR * 0.35).add(new V3(0, 0, this.sz.rimR * 0.4)));
      }
      this.rimPts = rp;
      this.rim.geometry.dispose();
      this.rim.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp, true), 144, this.sz.rimR, 8, true);
      ['L', 'R'].forEach((s) => {
        const u = -Math.PI / 2 + (s === 'L' ? -1 : 1) * this.sz.eyeU;
        const q = this.hoodPoint(u, 0, gL, gR, new V3());
        const d = q.clone().sub(this.hc).normalize();
        q.addScaledVector(d, this.sz.rimR * 0.4).add(new V3(0, 0, this.sz.rimR * 1.25));
        this.eye[s].copy(q);
        const e = this.eyeMeshes[s];
        e.position.copy(q);
        e.rotation.set(-0.35, 0, 0);
      });
    }
    hoodRadiusAt() { return this.sz.rh; }

    // walk a string of length rem down from p: over the chest, then straight down, then along the floor
    march(p, rem, side, t, pts) {
      const sz = this.sz;
      const sgn = side === 'L' ? -1 : 1;
      const step = 0.018;
      let onFloor = p.y <= sz.strR + 1e-4;
      let k = 0;
      p = p.clone();
      while (rem > 1e-5 && k < 400) {
        const h = Math.min(step, rem);
        let next;
        if (!onFloor) {
          const sway = Math.sin(t * 1.3 + k * 0.08 + sgn) * 0.00012 * k;
          next = new V3(p.x + sgn * 0.0022 + sway, p.y - h, p.z);
          next.z = Math.max(surfaceZ(sz, next.y) + sz.strR * 1.6, p.z - h * 0.6);
          if (next.y < sz.strR) { next.y = sz.strR; onFloor = true; }
          const seg = next.sub(p); seg.multiplyScalar(h / Math.max(1e-6, seg.length()));
          next = p.clone().add(seg);
          if (!onFloor) next.z = Math.max(next.z, surfaceZ(sz, next.y) + sz.strR * 1.6);
        } else {
          next = new V3(p.x + sgn * h * 0.25, sz.strR, p.z + h * 0.95);
        }
        p = next; pts.push(p.clone()); rem -= h; k++;
      }
      return pts;
    }
    // path of a hanging string of exposed length L from its eyelet
    hangPath(side, L, t) {
      const E = this.eye[side];
      const p0 = E.clone().add(new V3(0, -0.004, 0.006));
      const pts = [E.clone(), p0];
      this.march(p0, Math.max(0, L - 0.0072), side, t, pts);
      return resample(pts, NS);
    }
    // path of a string held at arc length l by a finger at F: eyelet→finger (sagging if slack), the rest hangs from F
    heldPath(side, L, l, F, t) {
      const sz = this.sz, E = this.eye[side];
      const D = E.distanceTo(F);
      const pts = [];
      let C = null;
      if (D < l - 1e-4) {
        const s = Math.min(l * 0.5, Math.sqrt((3 * D * (l - D)) / 8));
        C = E.clone().add(F).multiplyScalar(0.5).add(new V3(0, -2 * s, 0));
      }
      for (let i = 0; i <= 30; i++) {
        const u = i / 30;
        let q;
        if (C) q = E.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(C, 2 * u * (1 - u)).addScaledVector(F, u * u);
        else q = E.clone().lerp(F, u);
        if (i < 30) q.z = Math.max(q.z, surfaceZ(sz, q.y) + sz.strR * 1.6);
        if (q.y < sz.strR) q.y = sz.strR;
        pts.push(q);
      }
      if (L - l > 0.004) this.march(pts[pts.length - 1], L - l, side, t, pts);
      return resample(pts, NS);
    }

    // model: {L, R, grab:{L:V3|null,R:V3|null}, lost:{L:bool,R:bool}, knot:0..1, t}
    render(dt, m) {
      this.setGather(m.gL, m.gR);
      ['L', 'R'].forEach((side) => {
        const s = this.str[side];
        const target = m.lost[side] ? 0 : m[side];
        if (s.shownL === 0 && !s.init) { s.shownL = target; s.init = true; }
        const rate = m.lost[side] ? 5 : 14;
        if (m.grab[side]) s.shownL = target;
        else s.shownL += (target - s.shownL) * Math.min(1, dt * rate);
        if (m.lost[side] && s.shownL < 0.012) { s.gone = true; }
        if (!m.lost[side]) s.gone = false;
        s.mesh.visible = s.tip.visible = !s.gone;
        if (s.gone) { s.knot.visible = false; return; }
        let pts;
        const grab = m.grab[side];
        if (grab) {
          pts = this.heldPath(side, s.shownL, Math.min(grab.l, s.shownL), grab.F, m.t);
          s.from = pts; s.blend = 0;
        } else {
          pts = this.hangPath(side, s.shownL, m.t);
          if (s.from && s.blend < 1) {
            s.blend = Math.min(1, s.blend + dt / 0.38);
            const e = 1 - Math.pow(1 - s.blend, 3);
            const k = Math.sin(s.blend * Math.PI) * 0.03 * (1 - s.blend);
            pts = pts.map((p, i) => s.from[i].clone().lerp(p, e).add(new V3(0, 0, k * (i / NS))));
          }
        }
        s.pts = pts;
        s.mesh.geometry.dispose();
        s.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, this.sz.strR, 7, false);
        const a = pts[pts.length - 1], b = pts[pts.length - 4];
        const dir = a.clone().sub(b).normalize();
        s.tip.position.copy(a).addScaledVector(dir, -0.012);
        s.tip.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir);
        const kt = m.knot || 0;
        s.knot.visible = kt > 0.01;
        if (s.knot.visible) {
          const c = pts[pts.length - 6];
          s.knot.position.copy(c);
          s.knot.scale.setScalar(Math.min(1, kt * 1.3) * (1 + Math.sin(Math.min(1, kt) * Math.PI) * 0.25));
          s.knot.rotation.set(kt * 6, kt * 4 + (side === 'L' ? 0 : 1), 0.3);
        }
      });
      // lump of a string lost inside the tunnel
      if (m.lumpU != null) {
        const u = m.lumpU;
        const q = this.hoodPoint(u, 0, m.gL, m.gR, new V3());
        const d = q.clone().sub(this.hc).normalize();
        this.lump.position.copy(q.addScaledVector(d, this.sz.rimR * 0.9).add(new V3(0, 0, this.sz.rimR * 0.5)));
        this.lump.visible = true;
      } else this.lump.visible = false;
    }

    tipLocal(side) { const s = this.str[side]; return s.pts ? s.pts[s.pts.length - 1].clone() : this.eye[side].clone(); }
    stringPoints(side) { return this.str[side].pts || []; }

    wear(kid) {
      kid.body.add(this.group);
      this.sleeves.forEach((g, i) => kid.arms[i].pivot.add(g));
      kid.shirt.visible = false;
      kid.arms.forEach((a) => { a.sleeve.visible = false; a.hand.position.y = -(this.sz.sleeveLen + (this.spec.size === 'B' ? -0.06 : 0.015)); });
    }
    takeOff(kid) {
      kid.body.remove(this.group);
      this.sleeves.forEach((g, i) => kid.arms[i].pivot.remove(g));
      kid.shirt.visible = true;
      kid.arms.forEach((a) => { a.sleeve.visible = true; a.hand.position.y = -0.44; });
    }

    // frozen copy of the hood as it is now (its spread shape), centred on the hood
    snapshotHood() {
      const g = new THREE.Group();
      const geo = this.hoodGeo.clone();
      geo.translate(-this.hc.x, -this.hc.y, -this.hc.z);
      mesh(geo, this.outerMat.clone(), g);
      mesh(geo, this.liningMat.clone(), g);
      const rim = this.rim.geometry.clone(); rim.translate(-this.hc.x, -this.hc.y, -this.hc.z);
      mesh(rim, this.ribMat.clone(), g);
      return g;
    }
  }
  H.Hoodie = Hoodie;

  // a hoodie hanging on the rack (smaller stand-in that shows colour and size of the ones still to do)
  H.makeHanging = function (spec) {
    const sz = SIZES[spec.size];
    const g = new THREE.Group();
    const body = mat(spec.body, { roughness: 0.92, side: THREE.DoubleSide });
    const rib = mat(new THREE.Color(spec.body).multiplyScalar(0.82), { roughness: 0.95 });
    const inner = new THREE.Group(); g.add(inner);
    const top = sz.profile[sz.profile.length - 1][1];
    inner.position.y = -top - 0.12;
    const prof = sz.profile.map(([r, y]) => new THREE.Vector2(r, y));
    const t = mesh(new THREE.LatheGeometry(prof, 28), body, inner); t.scale.set(sz.xs, 1, 0.62);
    const hood = mesh(new THREE.SphereGeometry(sz.rh * 0.9, 20, 14), body, inner, 0, top + 0.02, -0.13); hood.scale.set(1, 0.85, 0.55);
    [-1, 1].forEach((s) => {
      const sl = mesh(new THREE.CylinderGeometry(sz.sleeveR * 0.9, sz.sleeveR, sz.sleeveLen, 12), body, inner, s * (profileR(sz, 0.9) * sz.xs + sz.sleeveR * 0.6), 0.97 - sz.sleeveLen / 2, 0);
      sl.rotation.z = s * 0.08;
      const st = mesh(new THREE.CylinderGeometry(sz.strR, sz.strR, 0.22 + 0.1 * (s > 0 ? spec.R : spec.L), 6), mat(spec.str), inner, s * 0.07, top - 0.16, profileR(sz, top - 0.15) * 0.62 + 0.03);
      st.position.y -= (0.1 * (s > 0 ? spec.R : spec.L)) / 2;
    });
    const hanger = mat(0x9b7650, { roughness: 0.5 });
    const bar = mesh(new THREE.CylinderGeometry(0.012, 0.012, profileR(sz, 0.95) * 2.1, 8), hanger, g, 0, -0.1, 0); bar.rotation.z = Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI * 1.3), W.metal, g, 0, -0.005, 0).rotation.z = -0.3;
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 6), W.metal, g, 0, -0.06, 0);
    g.scale.setScalar(0.52);
    return g;
  };

  // a hoodie folded with its knotted strings on top
  H.makeFolded = function (spec) {
    const g = new THREE.Group();
    const body = mat(spec.body, { roughness: 0.92 });
    const big = spec.size === 'B' ? 1.12 : 1;
    const b = mesh(new THREE.BoxGeometry(0.52 * big, 0.07, 0.4 * big), body, g, 0, 0.035, 0);
    const fold = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52 * big, 12, 1, false, 0, Math.PI), body, g, 0, 0.035, 0.2 * big);
    fold.rotation.z = Math.PI / 2;
    const hood = mesh(new THREE.SphereGeometry(0.12 * big, 16, 10, 0, TAU, 0, Math.PI / 2), mat(spec.lining), g, 0, 0.07, -0.07);
    hood.scale.set(1.2, 0.25, 0.9);
    [-1, 1].forEach((s) => {
      const st = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), mat(spec.str), g, s * 0.05, 0.078, 0.06);
      st.rotation.x = Math.PI / 2;
      mesh(new THREE.TorusKnotGeometry(0.016, 0.007, 32, 5, 2, 3), mat(spec.str), g, s * 0.05, 0.085, 0.14);
    });
    b.castShadow = true;
    return g;
  };

  // knot keepsake for the garland
  H.makeKnot = function (spec) {
    const g = new THREE.Group();
    const m = mat(spec.str, { roughness: 0.7 });
    mesh(new THREE.TorusKnotGeometry(0.045, 0.017, 64, 8, 2, 3), m, g);
    [-1, 1].forEach((s) => {
      const e = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.13, 6), m, g, s * 0.025, -0.09, 0);
      e.rotation.z = s * 0.25;
      mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.035, 8), mat(0xe9e4da, { metalness: 0.3, roughness: 0.35 }), g, s * 0.041, -0.16, 0).rotation.z = s * 0.25;
    });
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 5), mat(0xb98d5e), g, 0, 0.08, 0);
    return g;
  };

  // safety pin used to thread a lost string back
  H.makePin = function () {
    const g = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const a = t * Math.PI * 2;
      pts.push(new V3(Math.sin(a) * 0.035 * (a < Math.PI ? 1 : 0.8), Math.cos(a) * 0.12, 0));
    }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.0065, 6, true), W.metal, g);
    mesh(new THREE.TorusGeometry(0.018, 0.006, 6, 16), W.metal, g, 0, -0.12, 0);
    mesh(new THREE.BoxGeometry(0.03, 0.045, 0.022), mat(0xf0c04a, { metalness: 0.6, roughness: 0.3 }), g, 0.0, 0.115, 0);
    g.rotation.z = -0.5;
    return g;
  };

  // translucent mitten used for wordless hints
  H.makeMitten = function (color) {
    const g = new THREE.Group();
    const m = mat(color || 0xffffff, { transparent: true, opacity: 0.6, roughness: 0.5, emissive: 0x222222, depthWrite: false });
    const palm = mesh(new THREE.SphereGeometry(0.06, 18, 12), m, g, 0, 0, 0, true); palm.scale.set(1, 1.25, 0.7);
    const th = mesh(new THREE.CapsuleGeometry(0.022, 0.05, 4, 8), m, g, -0.055, -0.015, 0.01, true); th.rotation.z = 0.9;
    const cuff = mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.04, 14), m, g, 0, 0.085, 0, true);
    g.userData.mat = m;
    g.renderOrder = 10;
    return g;
  };
})();
