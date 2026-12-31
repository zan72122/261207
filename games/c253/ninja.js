// c253 にんじゃ — 立体の忍者キャラクターと表情・身ぶり
(function () {
  'use strict';
  const T = THREE;
  const { std, mesh, starShape } = W;

  window.makeNinja = function (scene) {
    const RN = W.RN;
    const N = { x: 0, z: -6.6, y: 0, vx: 0, vz: 0, state: 'PLAY', st: 0, fan: 0, fanFlash: 0, sweat: 0, look: { x: 0, z: 0 }, spin: 0 };
    const root = new T.Group();
    scene.add(root);
    const navy = std(0x2a2f5a, { roughness: 0.75 });
    const navyD = std(0x1c2042, { roughness: 0.8 });
    const skin = std(0xf3cba5, { roughness: 0.6 });
    const red = std(0xd8343a, { roughness: 0.5 });
    const white = std(0xffffff, { roughness: 0.25 });
    const black = std(0x101014, { roughness: 0.25 });

    // round disc he rides on (his mallet)
    const disc = mesh(new T.CylinderGeometry(RN, RN * 1.02, 0.26, 36), std(0x2f4aa0, { roughness: 0.3, metalness: 0.15 }), 0, 0.13, 0, root);
    const drim = mesh(new T.TorusGeometry(RN - 0.03, 0.05, 8, 36), std(0xeaeaff, { roughness: 0.3, metalness: 0.5 }), 0, 0.26, 0, root);
    drim.rotation.x = Math.PI / 2;

    const body = new T.Group();
    body.position.y = 0.26;
    root.add(body);
    // legs
    const legs = [];
    for (const s of [-1, 1]) {
      const pv = new T.Group();
      pv.position.set(s * 0.22, 0.55, 0);
      body.add(pv);
      mesh(new T.CylinderGeometry(0.13, 0.15, 0.5, 12), navyD, 0, -0.25, 0, pv);
      const foot = mesh(new T.SphereGeometry(0.17, 12, 8), black, 0, -0.5, 0.07, pv);
      foot.scale.set(1, 0.6, 1.4);
      legs.push(pv);
    }
    const torso = mesh(new T.SphereGeometry(0.55, 20, 16), navy, 0, 0.98, 0, body);
    torso.scale.set(1, 1.08, 0.86);
    const belt = mesh(new T.TorusGeometry(0.5, 0.075, 8, 24), red, 0, 0.76, 0, body);
    belt.rotation.x = Math.PI / 2;
    const knot = mesh(new T.SphereGeometry(0.1, 8, 6), red, 0.32, 0.74, 0.36, body);
    // scarf
    const scarf = mesh(new T.TorusGeometry(0.33, 0.09, 8, 20), red, 0, 1.42, 0, body);
    scarf.rotation.x = Math.PI / 2;
    const tails = [];
    let prev = body;
    for (let k = 0; k < 4; k++) {
      const seg = new T.Group();
      if (k === 0) seg.position.set(0.12, 1.42, -0.33); else seg.position.set(0, 0, -0.26);
      prev.add(seg);
      mesh(new T.BoxGeometry(0.16, 0.05, 0.28), red, 0, 0, -0.13, seg);
      tails.push(seg);
      prev = seg;
    }

    // head
    const head = new T.Group();
    head.position.y = 1.86;
    body.add(head);
    mesh(new T.SphereGeometry(0.6, 24, 18), navy, 0, 0, 0, head);
    const band = mesh(new T.CylinderGeometry(0.605, 0.605, 0.34, 32, 1, true, -1.15, 2.3), skin, 0, 0.04, 0, head);
    band.material = skin.clone();
    band.material.side = T.DoubleSide;
    const eyes = [], pupils = [], brows = [];
    for (const s of [-1, 1]) {
      const eg = new T.Group();
      eg.position.set(s * 0.2, 0.05, 0.53);
      head.add(eg);
      const e = mesh(new T.SphereGeometry(0.13, 14, 10), white, 0, 0, 0, eg);
      e.scale.z = 0.55;
      const p = mesh(new T.SphereGeometry(0.07, 10, 8), black, 0, 0, 0.06, eg);
      const hl = mesh(new T.SphereGeometry(0.022, 6, 4), white, 0.025, 0.03, 0.12, eg, false);
      eyes.push(eg); pupils.push(p);
      const b = mesh(new T.BoxGeometry(0.22, 0.055, 0.05), navyD, s * 0.2, 0.26, 0.56, head);
      brows.push(b);
    }
    const headband = mesh(new T.TorusGeometry(0.6, 0.06, 8, 32), red, 0, 0.27, 0, head);
    headband.rotation.x = Math.PI / 2;
    const hbTails = [];
    for (const s of [-1, 1]) {
      const g = new T.Group();
      g.position.set(s * 0.08, 0.27, -0.58);
      head.add(g);
      mesh(new T.BoxGeometry(0.1, 0.04, 0.5), red, 0, 0, -0.25, g);
      hbTails.push(g);
    }
    // little mouth (shown on laugh/cheer)
    const mouth = mesh(new T.SphereGeometry(0.08, 10, 6), std(0x6a1a1a), 0, -0.2, 0.55, head, false);
    mouth.scale.set(1.4, 0.7, 0.4);
    mouth.visible = false;

    // arms
    const arms = [];
    for (const s of [-1, 1]) {
      const pv = new T.Group();
      pv.position.set(s * 0.56, 1.28, 0);
      body.add(pv);
      mesh(new T.CylinderGeometry(0.1, 0.11, 0.55, 10), navy, 0, -0.27, 0, pv);
      const hand = mesh(new T.SphereGeometry(0.15, 12, 8), navyD, 0, -0.58, 0, pv);
      arms.push({ pv, hand, s });
    }
    // folding fan (parry) held by the right hand
    const fanTex = W.tex(256, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 ? '#fff4e2' : '#e2403a';
        g.beginPath(); g.moveTo(w / 2, h);
        const a0 = Math.PI + (i / 12) * Math.PI, a1 = Math.PI + ((i + 1) / 12) * Math.PI;
        g.arc(w / 2, h, w / 2, a0, a1); g.closePath(); g.fill();
      }
      g.fillStyle = '#f0c040'; g.beginPath(); g.arc(w / 2, h * 0.62, 18, 0, 7); g.fill();
    });
    const fanG = new T.Group();
    const fanMat = std(0xffffff, { map: fanTex, transparent: true, side: T.DoubleSide, roughness: 0.6, emissive: 0xffe08a, emissiveIntensity: 0 });
    const fanMesh = new T.Mesh(new T.CircleGeometry(1.15, 24, 0, Math.PI), fanMat);
    fanMesh.castShadow = true;
    fanG.add(fanMesh);
    const ribMat = std(0x5a3418);
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI;
      const r = mesh(new T.BoxGeometry(0.03, 1.15, 0.03), ribMat, Math.cos(a) * 0.575, Math.sin(a) * 0.575, 0.01, fanG);
      r.rotation.z = a - Math.PI / 2;
    }
    fanG.position.set(0, 1.25, 0.75);
    fanG.scale.setScalar(0.001);
    body.add(fanG);

    // dizzy stars
    const starGeo = new T.ExtrudeGeometry(starShape(5, 0.16, 0.07), { depth: 0.05, bevelEnabled: false });
    const starMat = std(0xffd84a, { emissive: 0xffb000, emissiveIntensity: 0.8 });
    const stars = new T.Group();
    stars.position.y = 2.55;
    body.add(stars);
    for (let k = 0; k < 5; k++) { const s = new T.Mesh(starGeo, starMat); stars.add(s); }
    stars.visible = false;
    // sweat drop
    const sweat = mesh(new T.SphereGeometry(0.1, 10, 8), std(0x9fd8ff, { roughness: 0.1, transparent: true, opacity: 0.9 }), 0.55, 2.2, 0.3, body, false);
    sweat.scale.set(0.8, 1.4, 0.8);
    sweat.visible = false;
    // little white flag (surrender)
    const wflag = new T.Group();
    mesh(new T.CylinderGeometry(0.025, 0.025, 1.0, 6), std(0x8a6a40), 0, 0.5, 0, wflag);
    const wcl = mesh(new T.PlaneGeometry(0.5, 0.34), std(0xffffff, { side: T.DoubleSide }), 0.25, 0.82, 0, wflag);
    wflag.position.set(0, -0.6, 0);
    wflag.visible = false;
    arms[0].pv.add(wflag);

    root.traverse((o) => { if (o.isMesh && o !== mouth) o.castShadow = true; });

    N.root = root;
    N.parts = { body, head, arms, legs, eyes, pupils, brows, tails, hbTails, fanG, fanMat, stars, sweat, mouth, wflag, wcl, disc };

    N.setState = function (s) { if (N.state !== s) { N.state = s; N.st = 0; } };

    // visual animation; game logic positions root
    N.pose = function (dt, t, ball) {
      N.st += dt;
      const P = N.parts;
      const st = N.state, k = N.st;
      const spd = Math.hypot(N.vx, N.vz);
      root.position.set(N.x, N.y, N.z);
      // reset
      let bodyY = 0.26, bodyRX = 0, bodyRZ = 0, headRX = 0, headRZ = 0, headRY = 0;
      let aL = { x: 0, z: 0.25 }, aR = { x: 0, z: -0.25 };
      let lL = 0, lR = 0, eyeS = 1, browT = 0, browY = 0;
      let rootRX = 0, rootRY = 0, rootRZ = 0;
      P.mouth.visible = false;
      P.stars.visible = false;
      P.wflag.visible = false;
      const hop = Math.abs(Math.sin(t * 15)) * 0.14 * Math.min(1, spd / 4);
      bodyY += hop;
      bodyRZ = -N.vx * 0.035;
      bodyRX = N.vz * 0.025;
      lL = Math.sin(t * 15) * 0.6 * Math.min(1, spd / 4);
      lR = -lL;
      aL.x = -lL * 0.6; aR.x = lL * 0.6;
      if (st === 'PLAY') {
        aL.z = 0.35 + Math.sin(t * 3) * 0.08; aR.z = -0.35 - Math.sin(t * 3) * 0.08;
        if (N.swing > 0) { aR.x = -1.9 * N.swing; aR.z = -0.2; aL.x = -0.8 * N.swing; }
        if (N.ready) { aR.x = -1.2; aR.z = -0.9; browT = 0.35; }
      } else if (st === 'BRACE') {
        aL.z = 2.5 + Math.sin(t * 30) * 0.15; aR.z = -2.5 - Math.sin(t * 30) * 0.15;
        eyeS = 1.35; browY = 0.06; browT = -0.35;
        if (N.fan > 0.5) { aR.z = -0.4; aR.x = -1.5; }
      } else if (st === 'PARRY') {
        const s = Math.min(1, k / 0.12);
        aR.x = -1.6; aR.z = -0.4 - s * 0.9;
        aL.z = 0.6; browT = 0.4;
        P.mouth.visible = k > 0.2;
      } else if (st === 'KNOCKED') {
        rootRX = -N.spin; rootRZ = Math.sin(k * 9) * 0.4;
        aL.z = 2.2 + Math.sin(k * 25) * 0.7; aR.z = -2.2 - Math.cos(k * 23) * 0.7;
        lL = Math.sin(k * 28) * 0.9; lR = -lL;
        eyeS = 1.5; browY = 0.08; browT = -0.4;
      } else if (st === 'DIZZY') {
        bodyY = 0.05; bodyRX = -0.35;
        lL = -1.3; lR = -1.3;
        aL.z = 0.9; aR.z = -0.9;
        headRZ = Math.sin(k * 5) * 0.25; headRX = Math.cos(k * 5) * 0.1;
        P.stars.visible = true;
        P.stars.rotation.y = k * 4;
        P.stars.children.forEach((s, i) => { const a = (i / 5) * Math.PI * 2; s.position.set(Math.cos(a) * 0.65, Math.sin(k * 6 + i) * 0.06, Math.sin(a) * 0.65); s.rotation.y = -k * 4 - a; });
        eyeS = 0.7;
      } else if (st === 'CHEER') {
        bodyY += Math.abs(Math.sin(k * 9)) * 0.6;
        aL.z = 2.6 + Math.sin(k * 18) * 0.3; aR.z = -2.6 - Math.sin(k * 18) * 0.3;
        rootRY = Math.sin(k * 4) * 0.6;
        P.mouth.visible = true; browT = 0.3;
      } else if (st === 'SULK') {
        headRX = 0.45; bodyRX = 0.2;
        aL.z = 2.9; aL.x = -0.4; aR.z = -2.9; aR.x = -0.4;
        browT = -0.45; browY = -0.02;
        bodyY += Math.sin(k * 12) * 0.03;
      } else if (st === 'TAUNT') {
        bodyY += Math.abs(Math.sin(k * 10)) * 0.25;
        aL.x = -2.2; aL.z = 0.5;
        aR.z = -0.4 - Math.abs(Math.sin(k * 10)) * 0.8;
        headRZ = Math.sin(k * 10) * 0.2;
        P.mouth.visible = true; browT = 0.35;
      } else if (st === 'RECOVER') {
        const s = Math.min(1, k / 0.25);
        root.scale.setScalar(Math.max(0.01, s));
      } else if (st === 'WIN') {
        bodyY += Math.abs(Math.sin(k * 7)) * 0.5;
        rootRY = k * 5;
        aL.z = 2.4; aR.z = -1.0 - Math.sin(k * 14) * 1.2;
        P.mouth.visible = true; browT = 0.35;
      } else if (st === 'LOSE') {
        bodyY = 0.05; bodyRX = -0.2;
        lL = -1.3; lR = -1.3;
        aL.z = 2.3 + Math.sin(k * 8) * 0.4; aL.x = -0.3;
        aR.z = -0.8;
        P.wflag.visible = true;
        P.wcl.rotation.y = Math.sin(k * 9) * 0.5;
        headRX = 0.25; browT = -0.4;
      }
      if (st !== 'RECOVER') root.scale.setScalar(1);
      root.rotation.set(rootRX, rootRY, rootRZ);
      P.body.position.y = bodyY;
      P.body.rotation.set(bodyRX, 0, bodyRZ);
      P.head.rotation.set(headRX, headRY, headRZ);
      P.arms[0].pv.rotation.set(aL.x, 0, aL.z);
      P.arms[1].pv.rotation.set(aR.x, 0, aR.z);
      P.legs[0].rotation.x = lL; P.legs[1].rotation.x = lR;
      // eyes track the ball
      let lx = 0, ly = 0;
      if (ball) { lx = Math.max(-1, Math.min(1, (ball.x - N.x) / 4)); ly = Math.max(-1, Math.min(1, (N.z - ball.z) / 10)); }
      for (let i = 0; i < 2; i++) {
        P.eyes[i].scale.setScalar(eyeS);
        P.pupils[i].position.set(lx * 0.05, -0.02 - ly * 0.03, 0.06);
        P.brows[i].position.y = 0.26 + browY;
        P.brows[i].rotation.z = (i === 0 ? -1 : 1) * browT;
      }
      // tails sway
      for (let i = 0; i < P.tails.length; i++) { P.tails[i].rotation.y = Math.sin(t * 5 + i * 0.8) * 0.25 - N.vx * 0.04; P.tails[i].rotation.x = 0.15 + Math.sin(t * 4 + i) * 0.1 + Math.min(0.5, spd * 0.03); }
      for (let i = 0; i < 2; i++) { P.hbTails[i].rotation.y = (i ? 0.3 : -0.3) + Math.sin(t * 6 + i * 2) * 0.2; P.hbTails[i].rotation.x = 0.5 + Math.sin(t * 5 + i) * 0.15; }
      // fan
      N.fanFlash = Math.max(0, N.fanFlash - dt * 3);
      const fs = Math.max(0.001, N.fan);
      P.fanG.scale.setScalar(fs);
      P.fanG.rotation.z = (1 - N.fan) * 1.2 + (st === 'PARRY' ? Math.sin(Math.min(1, k / 0.15) * Math.PI) * 0.6 : 0);
      P.fanMat.emissiveIntensity = N.fanFlash * 1.5;
      // sweat
      P.sweat.visible = N.sweat > 0;
      if (P.sweat.visible) { P.sweat.position.y = 2.25 - ((t * 1.5) % 1) * 0.4; }
    };
    return N;
  };
})();
