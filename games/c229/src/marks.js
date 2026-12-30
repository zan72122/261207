// c229 — 3D marks: あれ？ bubbles, ! marks, laugh tokens, the 1-mm ring, the ghost hint hand, sparkles, confetti, HUD tray.
'use strict';

const MARKS = (() => {
  const { mat, roundBox, sphere, cyl, box, torus, mesh, group } = KIT;

  function glyphMat(color) {
    return mat(color, { rough: 0.45, emissive: color, ei: 0.25 });
  }
  // "?" made of a torus arc, a stem and a dot (real geometry, no text)
  function qGlyph(parent, color, s = 1) {
    const g = group(parent);
    const m = glyphMat(color);
    mesh(torus(0.1, 0.034, Math.PI * 1.42, 8, 22), m, g, 0, 0.07, 0, { rz: -Math.PI / 3, cast: false });
    mesh(cyl(0.032, 0.032, 0.08, 10), m, g, 0.012, -0.05, 0, { rz: 0.15, cast: false });
    mesh(sphere(0.04, 12, 10), m, g, 0.005, -0.17, 0, { cast: false });
    g.scale.setScalar(s);
    return g;
  }
  function exGlyph(parent, color, s = 1) {
    const g = group(parent);
    const m = glyphMat(color);
    mesh(cyl(0.045, 0.028, 0.24, 12), m, g, 0, 0.07, 0, { cast: false });
    mesh(sphere(0.042, 12, 10), m, g, 0, -0.14, 0, { cast: false });
    g.scale.setScalar(s);
    return g;
  }
  function bubble(parent, kind, color) {
    const g = group(parent);
    const shell = mesh(sphere(0.25, 24, 16), mat(0xffffff, { rough: 0.5 }), g, 0, 0, 0, { s: [1.18, 0.95, 0.42], cast: false });
    mesh(new T.ConeGeometry(0.07, 0.18, 10), mat(0xffffff, { rough: 0.5 }), g, -0.12, -0.24, 0, { rz: 0.5, cast: false });
    mesh(torus(0.25, 0.012, Math.PI * 2, 6, 32), mat(color, { rough: 0.6 }), g, 0, 0, 0.0, { s: [1.18, 0.95, 1], cast: false });
    const gl = kind === 'q' ? qGlyph(g, color, 0.95) : exGlyph(g, color, 0.95);
    gl.position.z = 0.11;
    g.userData = { kind, born: 0, shell };
    return g;
  }
  function smileFace(parent, s = 1, color = 0xffd34d) {
    const g = group(parent);
    mesh(cyl(0.2, 0.2, 0.06, 24), mat(color, { rough: 0.4, emissive: color, ei: 0.25 }), g, 0, 0, 0, { rx: Math.PI / 2, cast: false });
    const dark = mat(0x5a3a1a);
    mesh(sphere(0.025), dark, g, -0.07, 0.05, 0.035, { s: [1, 0.4, 0.6], cast: false });
    mesh(sphere(0.025), dark, g, 0.07, 0.05, 0.035, { s: [1, 0.4, 0.6], cast: false });
    mesh(torus(0.08, 0.017, Math.PI, 6, 14), dark, g, 0, -0.01, 0.035, { rz: Math.PI, cast: false });
    g.scale.setScalar(s);
    return g;
  }
  // 4-point twinkle star
  function sparkle(parent, color = 0xfff07a, s = 1) {
    const g = group(parent);
    const m = mat(color, { emissive: color, ei: 0.9, rough: 0.3 });
    mesh(new T.OctahedronGeometry(0.1, 0), m, g, 0, 0, 0, { s: [0.35, 1.3, 0.35], cast: false });
    mesh(new T.OctahedronGeometry(0.1, 0), m, g, 0, 0, 0, { s: [1.3, 0.35, 0.35], cast: false });
    g.scale.setScalar(s);
    return g;
  }

  // the "1 mm" ring: camera-facing torus whose projected radius equals FAR_R * H
  function ring(scene) {
    const g = group(scene);
    const rm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false });
    const fm = new T.MeshBasicMaterial({ color: 0xfff4c2, transparent: true, opacity: 0.12, depthTest: false, side: T.DoubleSide });
    const dm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthTest: false });
    const tor = new T.Mesh(new T.TorusGeometry(1, 0.022, 8, 72), rm);
    const disc = new T.Mesh(new T.CircleGeometry(1, 64), fm);
    const dots = new T.Group();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const d = new T.Mesh(sphere(0.03, 8, 6), dm);
      d.position.set(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0);
      dots.add(d);
    }
    const center = new T.Mesh(sphere(0.05, 12, 8), dm);
    for (const m of [tor, disc, dots, center]) {
      g.add(m);
      m.renderOrder = 20;
    }
    dots.children.forEach((d) => (d.renderOrder = 20));
    g.visible = false;
    g.userData = { rm, fm, dm, tor, dots };
    return g;
  }

  // translucent hint hand (index finger pointing down)
  function ghostHand(scene) {
    const g = group(scene);
    const m = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.25 });
    const palm = mesh(roundBox(0.32, 0.36, 0.14, 0.07), m, g, 0, 0.42, 0, { cast: false });
    mesh(cyl(0.05, 0.05, 0.34, 10), m, g, 0, 0.12, 0.01, { cast: false });
    mesh(sphere(0.05, 10, 8), m, g, 0, -0.05, 0.01, { cast: false });
    for (const x of [-0.1, 0.0, 0.1]) mesh(sphere(0.065, 10, 8), m, g, x + 0.03, 0.26, 0.07, { cast: false });
    mesh(cyl(0.045, 0.045, 0.2, 10), m, g, -0.18, 0.34, 0.03, { rz: 0.8, cast: false });
    mesh(cyl(0.12, 0.13, 0.22, 14), m, g, 0, 0.7, 0, { cast: false });
    g.traverse((o) => (o.renderOrder = 15));
    g.visible = false;
    return g;
  }

  // falling confetti (instanced boxes)
  function confetti(scene, n = 140) {
    const geo = new T.BoxGeometry(0.09, 0.02, 0.06);
    const m = new T.MeshStandardMaterial({ roughness: 0.6 });
    const inst = new T.InstancedMesh(geo, m, n);
    const cols = [0xff6b8a, 0xffd34d, 0x5aa9f0, 0x7fd277, 0xc28cff, 0xff9f43];
    const c = new T.Color();
    const parts = [];
    for (let i = 0; i < n; i++) {
      c.setHex(cols[i % cols.length]);
      inst.setColorAt(i, c);
      parts.push({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), w: new T.Vector3(), alive: false });
    }
    inst.instanceColor.needsUpdate = true;
    inst.visible = false;
    inst.frustumCulled = false;
    scene.add(inst);
    const dummy = new T.Object3D();
    return {
      inst,
      parts,
      burst(center, spread) {
        inst.visible = true;
        for (const q of parts) {
          q.alive = true;
          q.p.set(center.x + (Math.random() - 0.5) * spread, center.y + 2.4 + Math.random() * 1.6, center.z + (Math.random() - 0.5) * spread * 0.6);
          q.v.set((Math.random() - 0.5) * 1.2, -0.4 - Math.random() * 0.6, (Math.random() - 0.5) * 0.8);
          q.w.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        }
      },
      update(dt) {
        if (!inst.visible) return;
        parts.forEach((q, i) => {
          if (q.p.y > 0.03) {
            q.p.addScaledVector(q.v, dt);
            q.v.x += Math.sin(q.p.y * 3 + i) * dt * 0.8;
            q.r.x += q.w.x * dt;
            q.r.y += q.w.y * dt;
            q.r.z += q.w.z * dt;
          } else {
            q.p.y = 0.03;
            q.r.x = 0;
            q.r.z = 0;
          }
          dummy.position.copy(q.p);
          dummy.rotation.copy(q.r);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        });
        inst.instanceMatrix.needsUpdate = true;
      },
      hide() {
        inst.visible = false;
      },
    };
  }

  // ---------------- HUD tray (meshes parented to the perspective camera) ----------------
  function hudMat(color, opacity = 1) {
    return new T.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.45, depthTest: false, depthWrite: false, transparent: true, opacity });
  }
  function hudify(o) {
    o.traverse((m) => {
      m.renderOrder = 30;
      if (m.material) {
        m.material = m.material.clone();
        m.material.depthTest = false;
        m.material.depthWrite = false;
        m.material.transparent = true;
      }
      m.castShadow = false;
      m.receiveShadow = false;
    });
    return o;
  }
  function hud(camera) {
    const H = group(camera, 0, 0, -3);
    const tray = group(H);
    const plates = [],
      tiles = [],
      laughs = [];
    const plateColors = [0xcdeedd, 0xf8e6c6, 0xffd8c8];
    for (let s = 0; s < 3; s++) {
      const pg = group(tray, (s - 1) * 2.25, 0, 0);
      const plate = new T.Mesh(roundBox(1.9, 1.0, 0.08, 0.3, 3), hudMat(plateColors[s], 0.92));
      pg.add(plate);
      plates.push(pg);
      for (let k = 0; k < 2; k++) {
        const tg = group(pg, (k - 0.5) * 0.9, 0, 0.06);
        const disc = new T.Mesh(cyl(0.36, 0.36, 0.06, 28), hudMat(0xffffff, 0.95));
        disc.rotation.x = Math.PI / 2;
        tg.add(disc);
        const dot = new T.Mesh(sphere(0.07, 10, 8), hudMat(0xd8d0c4, 1));
        dot.position.z = 0.06;
        tg.add(dot);
        tiles.push({ g: tg, dot, fill: null });
      }
    }
    const lg = group(H);
    for (let i = 0; i < 3; i++) {
      const slot = group(lg, i * 0.82, 0, 0);
      const ring = new T.Mesh(torus(0.3, 0.035, Math.PI * 2, 8, 28), hudMat(0xffffff, 0.9));
      slot.add(ring);
      const face = hudify(smileFace(slot, 1.45, 0xffd34d));
      face.visible = false;
      face.position.z = 0.02;
      laughs.push({ slot, face });
    }
    const replay = group(H);
    const rDisc = new T.Mesh(cyl(0.62, 0.62, 0.08, 36), hudMat(0xffffff, 0.95));
    rDisc.rotation.x = Math.PI / 2;
    replay.add(rDisc);
    const arc = new T.Mesh(torus(0.34, 0.07, Math.PI * 1.55, 8, 30), hudMat(0x3d7be0));
    arc.position.z = 0.06;
    arc.rotation.z = Math.PI * 0.35;
    replay.add(arc);
    const head = new T.Mesh(new T.ConeGeometry(0.16, 0.24, 14), hudMat(0x3d7be0));
    const a1 = Math.PI * 0.35;
    head.position.set(Math.cos(a1) * 0.34, Math.sin(a1) * 0.34, 0.06);
    head.rotation.z = a1 - Math.PI;
    replay.add(head);
    replay.visible = false;
    H.traverse((m) => {
      m.renderOrder = 30;
    });

    function layout(cam) {
      const h2 = 3 * Math.tan(T.MathUtils.degToRad(cam.fov / 2));
      const unit = (2 * h2) / 10; // 1 unit = one tenth of the screen height
      H.scale.setScalar(unit);
      const halfW = 5 * cam.aspect;
      tray.position.set(-0.9, 4.25, 0);
      lg.position.set(halfW - 2.45, 4.25, 0);
      replay.position.set(0, -3.6, 0);
    }
    return { group: H, plates, tiles, laughs, replay, layout };
  }

  return { qGlyph, exGlyph, bubble, smileFace, sparkle, ring, ghostHand, confetti, hud, hudify, hudMat };
})();
