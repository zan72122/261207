// c229 — the family: papa, mama, nee (big sister). Articulated mesh characters with damped poses and walking.
'use strict';

const FAMILY = (() => {
  const { mat, own, roundBox, sphere, cyl, box, torus, mesh, group, damp, angDamp, clamp } = KIT;
  const SKIN = 0xffd9bd;

  const SPECS = {
    papa: { leg: 0.78, torso: 0.66, tr: 0.3, head: 0.31, arm: 0.66, shirt: 0x3d7be0, pants: 0x394060, hair: 0x4a3428, shoe: 0x2e2e38, tiltSign: 1 },
    mama: { leg: 0.7, torso: 0.58, tr: 0.27, head: 0.3, arm: 0.6, shirt: 0xef6a9a, pants: 0x7a5aa8, hair: 0x7a4a2a, shoe: 0xd9b58c, tiltSign: -1 },
    nee: { leg: 0.44, torso: 0.42, tr: 0.22, head: 0.28, arm: 0.44, shirt: 0xf2a20c, pants: 0xef6a9a, hair: 0x5a3a22, shoe: 0xf0473e, tiltSign: 1 },
  };

  function make(scene, who) {
    const S = SPECS[who];
    const P = { who, spec: S };
    const root = group(scene);
    const body = group(root);
    P.root = root;
    P.body = body;
    // legs
    P.hip = [];
    for (const side of [-1, 1]) {
      const hip = group(body, side * S.tr * 0.42, S.leg, 0);
      mesh(cyl(0.075, 0.07, S.leg - 0.06, 12), mat(S.pants), hip, 0, -(S.leg - 0.06) / 2, 0);
      mesh(roundBox(0.17, 0.1, 0.28, 0.05, 2), mat(S.shoe, { rough: 0.5 }), hip, 0, -S.leg + 0.05, 0.05);
      P.hip.push(hip);
    }
    // torso
    const torso = group(body, 0, S.leg, 0);
    P.torso = torso;
    mesh(roundBox(S.tr * 2, S.torso, S.tr * 1.35, S.tr * 0.55, 3), mat(S.shirt, { rough: 0.8 }), torso, 0, S.torso / 2, 0);
    if (who === 'mama') {
      mesh(roundBox(S.tr * 1.3, S.torso * 0.75, 0.04, 0.02, 2), mat(0xffffff), torso, 0, S.torso * 0.38, S.tr * 0.7);
      mesh(cyl(S.tr * 1.05, S.tr * 1.25, 0.32, 18), mat(S.shirt, { rough: 0.8 }), torso, 0, -0.08, 0);
    }
    if (who === 'nee') {
      mesh(cyl(S.tr * 0.95, S.tr * 1.45, 0.3, 18), mat(0xef6a9a, { rough: 0.8 }), torso, 0, -0.05, 0);
      mesh(sphere(0.04), mat(0xffffff), torso, 0, S.torso * 0.75, S.tr * 0.68);
    }
    if (who === 'papa') {
      mesh(box(0.05, S.torso * 0.6, 0.02), mat(0xffffff), torso, 0, S.torso * 0.55, S.tr * 0.69);
      mesh(box(0.08, 0.06, 0.03), mat(0xe25b4a), torso, 0, S.torso * 0.9, S.tr * 0.7);
    }
    // arms
    P.sh = [];
    P.hand = [];
    for (const side of [-1, 1]) {
      const sh = group(torso, side * (S.tr + 0.06), S.torso - 0.1, 0);
      mesh(cyl(0.065, 0.06, S.arm - 0.05, 10), mat(S.shirt, { rough: 0.8 }), sh, 0, -(S.arm - 0.05) / 2, 0);
      const hand = mesh(sphere(0.075, 14, 10), mat(SKIN), sh, 0, -S.arm, 0);
      P.sh.push(sh);
      P.hand.push(hand);
    }
    // head
    const neck = group(torso, 0, S.torso, 0);
    mesh(cyl(0.07, 0.08, 0.1, 10), mat(SKIN), neck, 0, 0.03, 0);
    const hp = group(neck, 0, 0.06, 0);
    P.headPivot = hp;
    const head = group(hp, 0, S.head * 0.95, 0);
    P.head = head;
    const r = S.head;
    mesh(sphere(r, 28, 20), mat(SKIN, { rough: 0.6 }), head, 0, 0, 0);
    mesh(sphere(0.06), mat(SKIN), head, -r * 0.98, -0.02, 0, { s: [0.5, 1, 0.8] });
    mesh(sphere(0.06), mat(SKIN), head, r * 0.98, -0.02, 0, { s: [0.5, 1, 0.8] });
    // hair
    const hairM = mat(S.hair, { rough: 0.85 });
    if (who === 'papa') {
      mesh(new T.SphereGeometry(r * 1.05, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, head, 0, 0.02, -0.02);
      mesh(sphere(r * 0.5), hairM, head, 0, 0.12, -r * 0.55, { s: [1.6, 1.1, 0.8] });
      // glasses
      const gm = mat(0x2b2b36, { rough: 0.3 });
      mesh(torus(0.065, 0.012, Math.PI * 2, 6, 18), gm, head, -0.11, 0.04, r * 0.9);
      mesh(torus(0.065, 0.012, Math.PI * 2, 6, 18), gm, head, 0.11, 0.04, r * 0.9);
      mesh(box(0.07, 0.012, 0.012), gm, head, 0, 0.05, r * 0.95);
    } else if (who === 'mama') {
      mesh(new T.SphereGeometry(r * 1.08, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM, head, 0, 0.0, -0.03);
      mesh(sphere(r * 0.9), hairM, head, 0, -0.05, -r * 0.35, { s: [1.15, 1.0, 0.9] });
      mesh(sphere(0.07), mat(0xffd34d), head, r * 0.6, r * 0.55, 0.1);
    } else {
      mesh(new T.SphereGeometry(r * 1.06, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM, head, 0, 0.02, -0.02);
      for (const side of [-1, 1]) {
        const tail = group(head, side * r * 0.95, 0.05, -0.05);
        mesh(sphere(0.06), mat(0xef6a9a), tail, 0, 0, 0);
        mesh(sphere(0.11), hairM, tail, side * 0.08, -0.12, 0, { s: [0.8, 1.4, 0.8] });
      }
    }
    // face
    const fz = r * 0.9;
    P.eyes = [];
    P.brows = [];
    for (const side of [-1, 1]) {
      const eye = group(head, side * r * 0.33, r * 0.12, fz);
      mesh(sphere(0.045, 14, 10), mat(0x1e1a22, { rough: 0.3 }), eye, 0, 0, 0, { s: [1, 1.2, 0.6] });
      mesh(sphere(0.014, 8, 6), mat(0xffffff, { emissive: 0xffffff, ei: 0.6 }), eye, 0.014, 0.018, 0.024, { cast: false });
      P.eyes.push(eye);
      const brow = mesh(roundBox(0.09, 0.022, 0.02, 0.008, 2), mat(S.hair), head, side * r * 0.33, r * 0.38, fz * 0.97, { cast: false });
      P.brows.push(brow);
      mesh(sphere(0.05), mat(0xff9db0, { rough: 0.9 }), head, side * r * 0.55, -r * 0.18, fz * 0.88, { s: [1, 0.6, 0.4], cast: false });
    }
    const mouth = group(head, 0, -r * 0.33, fz * 1.02);
    P.mouth = {
      smile: mesh(torus(0.06, 0.014, Math.PI, 6, 14), mat(0x8a2b2b), mouth, 0, 0.03, 0, { rz: Math.PI, cast: false }),
      o: mesh(sphere(0.04, 12, 10), mat(0x6a1e24), mouth, 0, 0, 0, { s: [0.9, 1.2, 0.5], cast: false }),
      laugh: group(mouth, 0, 0, 0),
    };
    mesh(new T.SphereGeometry(0.085, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x6a1e24, { side: T.DoubleSide }), P.mouth.laugh, 0, 0.02, 0, {
      s: [1, 1, 0.45],
      cast: false,
    });
    mesh(sphere(0.04), mat(0xff7b8a), P.mouth.laugh, 0, -0.04, 0.012, { s: [1, 0.5, 0.4], cast: false });

    // held prop slot (right hand) and bubble stack (does not tilt with head)
    P.stack = group(root, 0, S.leg + S.torso + S.head * 2.1 + 0.32, 0);
    P.topY = S.leg + S.torso + S.head * 2;

    // contact shadow disc
    P.shadow = mesh(new T.CircleGeometry(0.38, 24), mat(0x000000, { opacity: 0.18, rough: 1 }), root, 0, 0.012, 0, {
      rx: -Math.PI / 2,
      cast: false,
      recv: false,
    });

    // current & target pose
    P.pose = defaultPose();
    P.cur = defaultPose();
    P.yaw = 0;
    P.yawTarget = 0;
    P.walkPhase = 0;
    P.path = [];
    P.speed = 1.7;
    P.tiltBase = 0;
    P.time = Math.random() * 10;
    setExpression(P, 'smile');
    return P;
  }

  function defaultPose() {
    return {
      armL: { x: 0, z: 0.12 },
      armR: { x: 0, z: 0.12 },
      tilt: 0,
      look: 0,
      nod: 0,
      bob: 0,
      roll: 0,
      lean: 0,
      squat: 0,
      brow: 0,
      waddle: 0,
    };
  }

  function setExpression(P, mode) {
    P.expr = mode;
    P.mouth.smile.visible = mode === 'smile' || mode === 'puzzled';
    P.mouth.o.visible = mode === 'o' || mode === 'wide';
    P.mouth.laugh.visible = mode === 'laugh';
    for (const e of P.eyes) {
      e.scale.set(mode === 'wide' ? 1.35 : 1, mode === 'laugh' ? 0.22 : mode === 'wide' ? 1.35 : 1, 1);
    }
  }

  function walkTo(P, points) {
    P.path = points.map((p) => p.clone());
  }
  function walking(P) {
    return P.path.length > 0;
  }

  // per-frame
  function update(P, dt, camYaw) {
    P.time += dt;
    const p = P.pose,
      c = P.cur,
      k = 9;
    // walking
    let moving = false;
    if (P.path.length) {
      const tgt = P.path[0];
      const dx = tgt.x - P.root.position.x,
        dz = tgt.z - P.root.position.z;
      const dist = Math.hypot(dx, dz);
      const stepLen = P.speed * dt;
      if (dist <= Math.max(0.03, stepLen)) {
        P.root.position.x = tgt.x;
        P.root.position.z = tgt.z;
        P.path.shift();
      } else {
        P.root.position.x += (dx / dist) * stepLen;
        P.root.position.z += (dz / dist) * stepLen;
        P.yawTarget = Math.atan2(dx, dz);
        moving = true;
      }
    }
    P.moving = moving;
    P.walkPhase += dt * (moving ? 9.5 : 0);
    const swing = moving ? Math.sin(P.walkPhase) * 0.55 : 0;
    P.yaw = angDamp(P.yaw, P.yawTarget, moving ? 10 : 6, dt);
    P.root.rotation.y = P.yaw;

    for (const key of ['tilt', 'look', 'nod', 'bob', 'roll', 'lean', 'squat', 'brow', 'waddle']) c[key] = damp(c[key], p[key], k, dt);
    for (const a of ['armL', 'armR']) {
      c[a].x = damp(c[a].x, p[a].x, k, dt);
      c[a].z = damp(c[a].z, p[a].z, k, dt);
    }
    const S = P.spec;
    const wad = c.waddle * Math.sin(P.time * 9);
    P.hip[0].rotation.x = swing + wad * 0.2;
    P.hip[1].rotation.x = -swing - wad * 0.2;
    P.hip[0].rotation.z = -0.25 * c.waddle;
    P.hip[1].rotation.z = 0.25 * c.waddle;
    P.sh[0].rotation.x = c.armL.x - swing * 0.6;
    P.sh[0].rotation.z = -c.armL.z;
    P.sh[1].rotation.x = c.armR.x + swing * 0.6;
    P.sh[1].rotation.z = c.armR.z;
    const breathe = Math.sin(P.time * 2.2) * 0.012;
    P.body.position.y = c.bob + (moving ? Math.abs(Math.sin(P.walkPhase)) * 0.05 : 0) + breathe - c.squat * S.leg * 0.45;
    P.body.rotation.z = c.roll + wad * 0.12;
    P.body.rotation.x = c.lean;
    if (c.squat > 0.01) {
      P.hip[0].rotation.x -= c.squat * 1.3;
      P.hip[1].rotation.x -= c.squat * 1.3;
    }
    P.headPivot.rotation.z = (P.tiltBase + c.tilt) * S.tiltSign;
    P.headPivot.rotation.y = c.look;
    P.headPivot.rotation.x = c.nod;
    P.brows[0].rotation.z = -c.brow * 0.5;
    P.brows[1].rotation.z = c.brow * 0.15;
    P.brows[0].position.y = S.head * (0.38 + c.brow * 0.1);
    // bubble stack faces the camera (yaw only), and stays above the head
    P.stack.rotation.y = camYaw - P.yaw;
    P.stack.position.y = P.topY + 0.32 - c.squat * S.leg * 0.45 + c.bob;
  }

  function handWorld(P, i, out) {
    return P.hand[i].getWorldPosition(out || new T.Vector3());
  }

  function build(scene) {
    return { papa: make(scene, 'papa'), mama: make(scene, 'mama'), nee: make(scene, 'nee') };
  }

  return { build, update, setExpression, walkTo, walking, handWorld, defaultPose, SPECS };
})();
