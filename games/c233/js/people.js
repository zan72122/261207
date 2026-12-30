/* 人物・動物・公園の固定物（おじさん、ゴミ箱、巻き込まれ役、噴水、出発台） */
(function () {
  'use strict';
  var T = THREE, K = window.K, S = 2;
  function since(n, t) { return n.tFire >= 0 ? t - n.tFire : -1; }
  function prog(f, t) { return f ? K.clamp((t - f.t0) / Math.max(0.001, f.t1 - f.t0), 0, 1) : 0; }
  function fdist(f) { return f ? Math.max(Math.abs(f.tx - f.fx), Math.abs(f.tz - f.fz)) * S : 0; }

  /* ---- 人の骨組み（+Z が正面、足元が原点） ---- */
  function person(o) {
    o = o || {};
    var skin = K.mat(o.skin || '#f1c9a5', { r: 0.6 });
    var shirt = K.mat(o.shirt || '#5b8bd9', { r: 0.8 });
    var pants = K.mat(o.pants || '#3c4250', { r: 0.85 });
    var shoes = K.mat(o.shoes || '#3a2a20', { r: 0.6 });
    var R = { g: new T.Group() };
    var belly = o.belly || 1;
    R.hips = K.group(R.g, 0, 0.9, 0);
    K.mesh(K.rbox(0.36 * Math.max(1, belly * 0.9), 0.22, 0.26 * belly, 0.09, 2), pants, 0, 0.0, 0, R.hips);
    function leg(side) {
      var h = K.group(R.hips, side * 0.1, -0.06, 0);
      K.mesh(K.cap(0.085, 0.28), pants, 0, -0.2, 0, h);
      var k = K.group(h, 0, -0.4, 0);
      K.mesh(K.cap(0.072, 0.3), pants, 0, -0.2, 0, k);
      K.mesh(K.rbox(0.14, 0.09, 0.26, 0.04, 2), shoes, 0, -0.41, 0.05, k);
      return { h: h, k: k };
    }
    R.legL = leg(1); R.legR = leg(-1);
    R.torso = K.group(R.hips, 0, 0.08, 0);
    var chest = K.mesh(K.cap(0.2, 0.3, 14), shirt, 0, 0.28, 0, R.torso);
    chest.scale.set(1.08 * belly, 1, 0.82 * belly);
    if (belly > 1.1) K.mesh(K.sph(0.24, 16, 12), shirt, 0, 0.17, 0.05, R.torso).scale.set(1.1 * belly, 0.9, 1.0 * belly);
    R.chest = chest;
    K.mesh(K.cyl(0.07, 0.08, 0.12, 10), skin, 0, 0.6, 0, R.torso);
    function arm(side) {
      var s = K.group(R.torso, side * (0.25 + (belly - 1) * 0.15), 0.5, 0);
      K.mesh(K.sph(0.08, 10, 8), shirt, 0, 0, 0, s);
      K.mesh(K.cap(0.062, 0.24), shirt, 0, -0.16, 0, s);
      var e = K.group(s, 0, -0.32, 0);
      K.mesh(K.cap(0.055, 0.22), o.sleeve ? shirt : skin, 0, -0.13, 0, e);
      var hand = K.mesh(K.sph(0.065, 10, 8), skin, 0, -0.3, 0, e);
      return { s: s, e: e, hand: hand };
    }
    R.armL = arm(1); R.armR = arm(-1);
    R.head = K.group(R.torso, 0, 0.66, 0);
    var hd = K.mesh(K.sph(0.19, 20, 16), skin, 0, 0.16, 0, R.head);
    hd.scale.set(1, 1.04, 0.98);
    [1, -1].forEach(function (s) { K.mesh(K.sph(0.045, 8, 6), skin, s * 0.185, 0.15, 0, R.head); });
    K.mesh(K.sph(0.038, 10, 8), K.mat(o.nose || '#e7a98a', { r: 0.6 }), 0, 0.13, 0.19, R.head);
    // 目・眉・口
    var white = K.mat('#ffffff', { r: 0.3 }), black = K.mat('#1b1714', { r: 0.3 });
    R.eyes = []; R.lids = [];
    [1, -1].forEach(function (s) {
      var eg = K.group(R.head, s * 0.068, 0.19, 0.158);
      K.mesh(K.sph(0.034, 10, 8), white, 0, 0, 0, eg, false).scale.set(1, 1.15, 0.6);
      var pu = K.mesh(K.sph(0.021, 8, 6), black, 0, -0.002, 0.018, eg, false);
      K.mesh(K.sph(0.007, 6, 4), white, 0.007, 0.008, 0.035, eg, false);
      var lid = K.mesh(K.tor(0.026, 0.006, 4, 10, Math.PI), black, 0, -0.004, 0.02, eg, false);
      lid.rotation.z = Math.PI; lid.visible = false;
      R.eyes.push({ g: eg, pu: pu }); R.lids.push(lid);
    });
    R.brows = [1, -1].map(function (s) {
      var b = K.mesh(K.rbox(0.07, 0.016, 0.02, 0.006, 1), K.mat(o.browCol || '#4a3628'), s * 0.07, 0.25, 0.168, R.head, false);
      return b;
    });
    R.smile = K.mesh(K.tor(0.045, 0.01, 4, 12, Math.PI), K.mat('#8a3a32'), 0, 0.085, 0.178, R.head, false);
    R.smile.rotation.z = Math.PI;
    R.ohMouth = K.mesh(K.sph(0.03, 10, 8), K.mat('#5a1f1c'), 0, 0.075, 0.175, R.head, false);
    R.ohMouth.scale.set(1, 1.3, 0.5); R.ohMouth.visible = false;
    if (o.hair) {
      var hair = K.mesh(new T.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), K.mat(o.hair, { r: 0.9 }), 0, 0.17, -0.01, R.head);
      hair.rotation.x = -0.25;
    }
    R.top = K.group(R.head, 0, 0.36, 0);
    R.setFace = function (e) {
      var sleep = e === 'sleep', sur = e === 'surprise', sad = e === 'sad', ang = e === 'angry';
      R.lids.forEach(function (l) { l.visible = sleep; });
      R.eyes.forEach(function (ey) { ey.g.visible = !sleep; ey.g.scale.setScalar(sur ? 1.3 : 1); ey.pu.scale.setScalar(sur ? 0.7 : 1); });
      R.brows.forEach(function (b, i) {
        var s = i ? -1 : 1;
        b.position.y = sur ? 0.28 : 0.25;
        b.rotation.z = ang ? s * 0.45 : sad ? -s * 0.4 : 0;
      });
      R.smile.visible = !sur && !ang && !sad;
      R.smile.rotation.z = sad ? 0 : Math.PI;
      R.smile.position.y = sad ? 0.06 : 0.085;
      R.ohMouth.visible = sur || ang;
      R.ohMouth.scale.set(ang ? 1.4 : 1, ang ? 0.5 : 1.3, 0.5);
      R.face = e;
    };
    R.setFace(o.face || 'calm');
    R.sit = function (seatY) {
      R.hips.position.y = seatY + 0.08;
      [R.legL, R.legR].forEach(function (l) { l.h.rotation.x = -Math.PI / 2; l.k.rotation.x = Math.PI / 2; });
    };
    R.stand = function () {
      R.hips.position.y = 0.9;
      [R.legL, R.legR].forEach(function (l) { l.h.rotation.x = 0; l.k.rotation.x = 0; });
    };
    R.run = function (ph, amp) {
      amp = amp == null ? 1 : amp;
      R.legL.h.rotation.x = Math.sin(ph) * 0.8 * amp; R.legR.h.rotation.x = -Math.sin(ph) * 0.8 * amp;
      R.legL.k.rotation.x = Math.max(0, -Math.sin(ph)) * 1.1 * amp; R.legR.k.rotation.x = Math.max(0, Math.sin(ph)) * 1.1 * amp;
      R.armL.s.rotation.x = -Math.sin(ph) * 0.8 * amp; R.armR.s.rotation.x = Math.sin(ph) * 0.8 * amp;
      R.armL.e.rotation.x = -0.9 * amp; R.armR.e.rotation.x = -0.9 * amp;
      R.hips.position.y = 0.9 + Math.abs(Math.cos(ph)) * 0.06 * amp;
    };
    R.g.traverse(function (m) { if (m.isMesh) m.castShadow = true; });
    return R;
  }

  function bench(parent, len, along) {
    var g = K.group(parent);
    var wood = K.mat('#b5794a', { r: 0.75 }), iron = K.mat('#2f3438', { m: 0.6, r: 0.4 });
    for (var i = 0; i < 3; i++) K.mesh(K.rbox(len, 0.06, 0.13, 0.02, 1), wood, 0, 0.47, -0.17 + i * 0.16, g);
    for (var j = 0; j < 2; j++) { var bk = K.mesh(K.rbox(len, 0.12, 0.05, 0.02, 1), wood, 0, 0.66 + j * 0.17, -0.33, g); bk.rotation.x = -0.15; }
    [-1, 1].forEach(function (s) {
      K.mesh(K.rbox(0.07, 0.45, 0.5, 0.02, 1), iron, s * (len / 2 - 0.15), 0.23, 0, g);
      K.mesh(K.rbox(0.07, 0.5, 0.07, 0.02, 1), iron, s * (len / 2 - 0.15), 0.7, -0.32, g);
      K.mesh(K.rbox(0.07, 0.06, 0.5, 0.02, 1), iron, s * (len / 2 - 0.15), 0.62, -0.05, g);
    });
    if (along) g.rotation.y = Math.PI / 2;
    return g;
  }

  /* ---- ゴミ箱 ---- */
  function trashCan() {
    var g = new T.Group();
    var body = K.group(g, 0, 0, 0);
    var green = K.mat('#2f6a4f', { r: 0.45, m: 0.35, side: true });
    K.mesh(new T.CylinderGeometry(0.42, 0.36, 0.95, 20, 1, true), green, 0, 0.475, 0, body);
    K.mesh(K.cyl(0.36, 0.36, 0.03, 20), green, 0, 0.02, 0, body);
    for (var i = 0; i < 3; i++) K.mesh(K.tor(0.37 + i * 0.025, 0.018, 6, 28), K.mat('#c9b263', { m: 0.7, r: 0.3 }), 0, 0.2 + i * 0.33, 0, body).rotation.x = Math.PI / 2;
    K.mesh(K.tor(0.43, 0.035, 8, 28), K.mat('#24523d', { m: 0.4, r: 0.4 }), 0, 0.95, 0, body).rotation.x = Math.PI / 2;
    // 中身のゴミ
    var junk = K.group(body, 0, 0, 0);
    var junkMats = [K.mat('#f4f1e8', { r: 1 }), K.mat('#d84a3c', { r: 0.4, m: 0.5 }), K.mat('#e3d06a', { r: 0.9 }), K.mat('#8fb7d9', { r: 0.4 })];
    for (var j = 0; j < 7; j++) {
      var jm = j % 3 === 1 ? K.mesh(K.cyl(0.06, 0.06, 0.17, 10), junkMats[1], 0, 0, 0, junk) : K.mesh(new T.IcosahedronGeometry(0.09, 0), junkMats[j % 4], 0, 0, 0, junk);
      jm.position.set((K.hash(j) - 0.5) * 0.4, 0.82 + K.hash(j * 2) * 0.12, (K.hash(j * 3) - 0.5) * 0.4); jm.rotation.set(j, j * 2, j);
    }
    g.userData.body = body; g.userData.junk = junk;
    g.traverse(function (m) { if (m.isMesh) m.castShadow = true; });
    return g;
  }

  /* ---- 散らかるゴミ（ポイ捨て） ---- */
  function litterPiece(i) {
    var m;
    if (i % 3 === 0) m = K.mesh(K.cyl(0.07, 0.07, 0.2, 10), K.mat(['#d84a3c', '#3c8fd8', '#e0b73c'][i % 3 === 0 ? (i / 3) % 3 : 0], { r: 0.4, m: 0.5 }));
    else if (i % 3 === 1) m = K.mesh(new T.IcosahedronGeometry(0.1, 0), K.mat('#f4f1e8', { r: 1, flat: true }));
    else m = K.mesh(K.rbox(0.22, 0.04, 0.16, 0.02, 1), K.mat('#f2d23d', { r: 0.6 }));
    return m;
  }

  var A = {};

  /* おじさん：ベンチに座り、ヘッドホンで音楽、スナックを食べ、ゴミを後ろへ放る */
  A.uncle = function (ctx) {
    var g = new T.Group();
    bench(g, 1.9);
    var R = person({ skin: '#efc39b', shirt: '#cf9a36', pants: '#50545e', shoes: '#5a3b25', belly: 1.35, browCol: '#5e5a55', nose: '#e59c80' });
    g.add(R.g); R.sit(0.47); R.g.position.z = 0.02;
    // 口ひげ
    [1, -1].forEach(function (s) { var mu = K.mesh(K.cap(0.022, 0.07, 8), K.mat('#6b655d'), s * 0.045, 0.11, 0.185, R.head, false); mu.rotation.z = s * 1.2; });
    // ハンチング帽
    var cap = K.group(R.head, 0, 0.27, -0.01);
    var tweed = K.canvasTex(64, 64, function (c, w, h) { c.fillStyle = '#7d5a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(40,25,15,0.5)'; for (var i = 0; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } });
    var capm = K.mesh(K.sph(0.21, 18, 10), K.mat('#7d5a3a', { r: 0.9, map: tweed, unique: true }), 0, 0, 0, cap); capm.scale.set(1.02, 0.45, 1.1);
    var brim = K.mesh(new T.CylinderGeometry(0.16, 0.16, 0.025, 18, 1, false, -Math.PI / 2, Math.PI), K.mat('#6a4a2f'), 0, -0.04, 0.12, cap); brim.scale.set(1.1, 1, 0.75);
    // ヘッドホン
    var hp = K.mesh(K.tor(0.21, 0.018, 6, 20, Math.PI), K.mat('#d8433a', { r: 0.4 }), 0, 0.17, 0, R.head); hp.rotation.y = Math.PI / 2;
    hp.position.y = 0.2;
    [1, -1].forEach(function (s) { K.mesh(K.cyl(0.06, 0.06, 0.05, 14), K.mat('#2b2b2b'), s * 0.205, 0.17, 0, R.head).rotation.z = Math.PI / 2; });
    // スナック袋
    var snack = K.mesh(K.rbox(0.16, 0.22, 0.07, 0.03, 1), K.mat('#e04a3a', { r: 0.3, m: 0.4 }), 0, -0.36, 0.03, R.armL.e);
    R.armL.s.rotation.x = -0.6; R.armL.e.rotation.x = -1.2;
    R.armR.s.rotation.x = -0.25; R.armR.e.rotation.x = -0.6;
    var steam = [];
    for (var si = 0; si < 4; si++) { var st = K.mesh(K.sph(0.08, 8, 6), K.mat('#ffffff', { t: 0.7 }), 0, 0, 0, R.head, false); st.visible = false; steam.push(st); }
    var toss = null, tossObj = null;
    var api = {
      g: g, R: R, cap: cap, headAnchor: R.top,
      toss: function (t, piece, to) { toss = { t0: t, to: to }; tossObj = piece; },
      update: function (n, t, env) {
        var rt = env.rt, st0 = n.state;
        R.head.rotation.z = Math.sin(rt * 4.2) * 0.05; // 音楽にのる
        R.head.rotation.x = 0;
        R.torso.rotation.x = 0; R.torso.rotation.z = 0;
        R.setFace('calm');
        var munch = (rt % 5) < 0.9;
        R.armL.s.rotation.x = munch ? -1.4 : -0.6; R.armL.e.rotation.x = munch ? -1.6 : -1.2;
        R.armR.s.rotation.x = -0.25; R.armR.s.rotation.z = 0; R.armR.e.rotation.x = -0.6;
        R.armL.s.rotation.z = 0;
        snack.visible = true;
        steam.forEach(function (s) { s.visible = false; });
        R.stand(); R.sit(0.47); R.g.position.z = 0.02;
        if (toss) {
          var k = (rt - toss.t0) / 0.9;
          if (k < 1) { R.armR.s.rotation.x = -Math.sin(k * Math.PI) * 2.6; R.armR.e.rotation.x = -0.3; R.torso.rotation.z = Math.sin(k * Math.PI) * 0.1; }
          if (tossObj) {
            var tk = K.clamp((rt - toss.t0 - 0.35) / 0.9, 0, 1);
            var from = new T.Vector3(-0.3, 1.6, 0), to = toss.to;
            tossObj.position.set(K.lerp(from.x, to.x, tk), K.lerp(from.y, to.y, tk) + Math.sin(tk * Math.PI) * 1.4, K.lerp(from.z, to.z, tk));
            tossObj.rotation.set(tk * 9, tk * 5, 0);
            tossObj.visible = rt - toss.t0 > 0.35;
            if (tk >= 1) { tossObj = null; }
          }
          if (k > 2) toss = null;
        }
        if (st0 === 'foul' || st0 === 'caught') {
          var s = since(n, t);
          R.stand();
          R.setFace('angry');
          R.armL.s.rotation.x = -1.5; R.armL.e.rotation.x = -0.2; R.armR.s.rotation.x = -1.5; R.armR.e.rotation.x = -0.2;
          if (s > 1.2) { R.armR.s.rotation.x = -2.6; R.armR.e.rotation.x = -0.4 + Math.sin(t * 12) * 0.4; R.armL.s.rotation.x = -0.3; }
          snack.visible = false;
          steam.forEach(function (sm, i) {
            var p = ((t * 0.9 + i * 0.25) % 1);
            sm.visible = true; sm.position.set((i % 2 ? 1 : -1) * (0.2 + p * 0.15), 0.3 + p * 0.5, 0); sm.scale.setScalar(0.6 + p);
            sm.material.opacity = 0.7 * (1 - p);
          });
        } else if (st0 === 'hatted') {
          var s2 = since(n, t);
          R.setFace('surprise');
          var fl = Math.sin(t * 14);
          R.armL.s.rotation.x = -2.4 + fl * 0.3; R.armR.s.rotation.x = -2.4 - fl * 0.3;
          R.armL.s.rotation.z = 0.4; R.armR.s.rotation.z = -0.4;
          R.armL.e.rotation.x = -0.4; R.armR.e.rotation.x = -0.4;
          if (s2 > 2.5) { R.armL.s.rotation.x = -0.4; R.armR.s.rotation.x = -0.4; R.armL.s.rotation.z = 0.2; R.armR.s.rotation.z = -0.2; }
          R.legL.k.rotation.x = Math.PI / 2 + (s2 < 2.5 ? Math.sin(t * 16) * 0.4 : 0);
          R.legR.k.rotation.x = Math.PI / 2 - (s2 < 2.5 ? Math.sin(t * 16) * 0.4 : 0);
          snack.visible = false;
          R.head.rotation.z = Math.sin(t * 6) * 0.08 * (s2 < 2.5 ? 1 : 0.2);
        }
      }
    };
    return api;
  };

  A.trash = function () {
    var g = new T.Group();
    var can = trashCan(); g.add(can);
    // 支柱と小さな踏み台
    K.mesh(K.cyl(0.5, 0.55, 0.06, 20), K.mat('#8f8a80', { r: 0.9 }), 0, 0.03, 0, g);
    return {
      g: g, can: can,
      update: function (n, t, env) {
        var tr = env.trash;
        var body = can.userData.body;
        can.position.set(0, 0, 0); can.rotation.set(0, 0, 0); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
        can.userData.junk.visible = true;
        if (n.state === 'idle') return;
        if (!tr) return;
        var d = window.TOBA.DIRS[tr.dir];
        var dx = (tr.x - tr.fx) * S, dz = (tr.z - tr.fz) * S;
        var hop = K.clamp((t - n.tFire) / 0.25, 0, 1);
        var p = K.clamp((t - tr.t0) / (tr.t1 - tr.t0), 0, 1);
        var land = env.trashLand;  // 着地先の頭の高さ（ワールド→このグループ基準）
        var endY = land ? land.y : 0, endX = land ? land.x : dx, endZ = land ? land.z : dz;
        if (p <= 0) { can.position.y = Math.sin(hop * Math.PI) * 0.25; can.rotation.x = -d[1] * hop * 0.2; can.rotation.z = d[0] * hop * 0.2; return; }
        var e = p;
        can.position.set(K.lerp(0, endX, e), K.lerp(0, endY, e) + Math.sin(e * Math.PI) * 3.2, K.lerp(0, endZ, e));
        // 進行方向に1回転半して逆さまに
        var flip = K.easeOut(e) * Math.PI * (land && land.upright ? 2 : 1);
        if (land && land.onHead) flip = K.easeOut(e) * Math.PI * 1;
        can.rotation.set(d[1] * flip, 0, -d[0] * flip);
        can.userData.junk.visible = e < 0.35;
        if (land && land.onHead && e >= 1) {
          can.position.y = endY + 0.95 + Math.sin(Math.min(1, (t - tr.t1) / 0.25) * Math.PI) * -0.1;
        } else if (e >= 1) {
          can.position.y = endY + (land && land.onHead ? 0.95 : 0.95);
          if (!(land && land.onHead)) { can.rotation.set(d[1] * Math.PI * 0.5 + (d[1] ? 0 : 0), 0, -d[0] * Math.PI * 0.5); can.position.y = endY + 0.42; }
        } else if (land && land.onHead) {
          can.position.y += e * 0.95;
        }
      }
    };
  };

  A.pigeons = function (ctx) {
    var g = new T.Group(), birds = [];
    var flockId = ctx.flock || 1;
    for (var i = 0; i < 7; i++) {
      var b = K.group(g, 0, 0, 0);
      var gray = K.mat(i % 3 === 2 ? '#8e8b93' : '#9aa1ad', { r: 0.8 });
      var bd = K.mesh(K.sph(0.15, 12, 10), gray, 0, 0.17, 0, b); bd.scale.set(0.85, 0.8, 1.3);
      K.mesh(K.sph(0.085, 10, 8), K.mat('#5f8a7a', { r: 0.4, m: 0.3 }), 0, 0.28, 0.12, b);
      var hd = K.group(b, 0, 0.36, 0.17);
      K.mesh(K.sph(0.07, 10, 8), K.mat('#8a91a0'), 0, 0, 0, hd);
      K.mesh(new T.ConeGeometry(0.022, 0.07, 6), K.mat('#3b3437'), 0, -0.01, 0.08, hd).rotation.x = Math.PI / 2;
      [1, -1].forEach(function (s) { K.mesh(K.sph(0.014, 6, 4), K.mat('#e2672e'), s * 0.04, 0.02, 0.045, hd, false); });
      K.mesh(new T.BoxGeometry(0.14, 0.03, 0.18), K.mat('#6c707b'), 0, 0.16, -0.24, b).rotation.x = 0.25;
      var wings = [1, -1].map(function (s) {
        var wg = K.group(b, s * 0.11, 0.22, 0);
        var w = K.mesh(K.sph(0.13, 10, 6), K.mat('#7d828f'), s * 0.05, 0, -0.02, wg); w.scale.set(0.5, 0.18, 1.1);
        return wg;
      });
      [1, -1].forEach(function (s) { K.mesh(K.cyl(0.01, 0.01, 0.1, 4), K.mat('#d0664a'), s * 0.05, 0.04, 0.02, b, false); });
      b.scale.setScalar(1.45);
      var a = i / 7 * Math.PI * 2 + K.hash(i + flockId * 9);
      var home = new T.Vector3(Math.cos(a) * (0.35 + K.hash(i * 3) * 0.4), 0, Math.sin(a) * (0.35 + K.hash(i * 5) * 0.4));
      b.position.copy(home); b.rotation.y = K.hash(i * 7) * 6.28;
      birds.push({ b: b, hd: hd, wings: wings, home: home, ph: K.hash(i * 11) * 6 });
    }
    g.traverse(function (m) { if (m.isMesh) m.castShadow = true; });
    return {
      g: g, headAnchor: null,
      update: function (n, t, env) {
        var f = env.flight(n.idx), rt = env.rt;
        birds.forEach(function (B, i) {
          var x = B.home.x, y = 0, z = B.home.z, ry = B.b.rotation.y, flap = 0;
          if (n.state === 'idle') {
            var peck = Math.max(0, Math.sin(rt * 3 + B.ph));
            B.hd.position.set(0, 0.36 - peck * 0.16, 0.17 + peck * 0.06);
            x += Math.sin(rt * 0.4 + B.ph) * 0.08; z += Math.cos(rt * 0.33 + B.ph) * 0.08;
            ry = B.ph + Math.sin(rt * 0.3 + i) * 0.8;
          } else {
            var s = since(n, t);
            var p = f ? prog(f, t) : 0, d = f ? fdist(f) : 0;
            var lift = K.ease(s / 0.45);
            ry = 0;
            if (n.state === 'active') { y = lift * 0.8 + K.hash(i) * 0.3 * lift; flap = 1; }
            else {
              var lp = K.clamp(p * 1.05 - i * 0.008, 0, 1);
              z = K.lerp(B.home.z, d + B.home.z * 0.7, lp);
              x = B.home.x * (1 + Math.sin(lp * Math.PI) * 0.6);
              y = (0.8 + K.hash(i) * 0.3) * (1 - lp) + Math.sin(lp * Math.PI) * (2.2 + K.hash(i * 2) * 0.6);
              flap = lp < 1 ? 1 : 0;
              if (lp >= 1) { var peck2 = Math.max(0, Math.sin(rt * 3 + B.ph)); B.hd.position.set(0, 0.36 - peck2 * 0.12, 0.17); }
              ry = lp < 1 ? 0 : B.ph;
            }
          }
          B.b.position.set(x, y, z); B.b.rotation.y = ry;
          B.wings.forEach(function (w, j) { w.rotation.z = flap ? (j ? -1 : 1) * Math.sin(rt * 30 + i) * 0.9 : 0; });
        });
      }
    };
  };

  A.napper = function () {
    var g = new T.Group();
    var bg = bench(g, 1.9); bg.rotation.y = 0;
    var R = person({ skin: '#e9bd96', shirt: '#7a9a63', pants: '#6b5a48', shoes: '#2a2a2a', hair: '#3a2c22', face: 'sleep' });
    g.add(R.g);
    var paper = K.group(R.head, 0, 0.2, 0.22);
    var ptex = K.canvasTex(128, 96, function (c, w, h) {
      c.fillStyle = '#efeadf'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#8c8c8c'; for (var i = 0; i < 8; i++) c.fillRect(8, 10 + i * 10, 50 + (i % 3) * 8, 4);
      c.fillStyle = '#b0b0b0'; c.fillRect(70, 10, 48, 34); for (var j = 0; j < 4; j++) c.fillRect(70, 52 + j * 9, 48, 4);
    });
    var pm = K.mesh(new T.PlaneGeometry(0.62, 0.46, 4, 1), K.mat('#ffffff', { map: ptex, side: true, unique: true, r: 1 }), 0, 0, 0, paper, false);
    pm.geometry.attributes.position.setZ(0, -0.06); pm.geometry.attributes.position.setZ(4, -0.06); pm.geometry.attributes.position.setZ(5, -0.06); pm.geometry.attributes.position.setZ(9, -0.06);
    var drops = [];
    for (var i = 0; i < 6; i++) { var dp = K.mesh(K.sph(0.035, 6, 4), K.mat('#79c6ea', { t: 0.8 }), 0, 0, 0, R.head, false); dp.visible = false; drops.push(dp); }
    var bubbles = [];
    for (var b2 = 0; b2 < 3; b2++) { var bb = K.mesh(K.sph(0.06 + b2 * 0.03, 10, 8), K.mat('#ffffff', { t: 0.55, r: 0.1 }), 0, 0, 0, g, false); bubbles.push(bb); }
    function lie() {
      R.g.rotation.set(0, 0, 0); R.g.position.set(0, 0, 0);
      R.hips.position.set(0, 0.6, 0);
      R.hips.rotation.set(0, 0, Math.PI / 2);
      R.legL.h.rotation.set(0, 0, 0); R.legR.h.rotation.set(0, 0, 0); R.legL.k.rotation.x = 0; R.legR.k.rotation.x = 0;
      R.legL.h.rotation.x = 0.1; R.legR.h.rotation.x = -0.15; R.legR.k.rotation.x = 0.5;
      R.armL.s.rotation.set(-0.6, 0, 0.2); R.armR.s.rotation.set(-0.6, 0, -0.2);
      R.armL.e.rotation.x = -1.8; R.armR.e.rotation.x = -1.8;
      R.torso.rotation.set(0, 0, 0); R.head.rotation.set(0.3, 0, 0);
    }
    lie();
    // 体を仰向けに（頭を東、足を西）
    R.hips.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    R.hips.position.set(0.15, 0.62, 0);
    return {
      g: g, R: R, headAnchor: R.top,
      update: function (n, t, env) {
        var s = since(n, t), rt = env.rt;
        drops.forEach(function (d) { d.visible = false; });
        if (n.state === 'idle') {
          R.setFace('sleep');
          R.hips.rotation.set(-Math.PI / 2, 0, Math.PI / 2); R.hips.position.set(0.15, 0.62, 0);
          R.torso.rotation.set(0, 0, 0);
          R.chest.scale.y = 1 + Math.sin(rt * 1.6) * 0.04;
          R.armL.s.rotation.set(-0.3, 0, 0.9); R.armR.s.rotation.set(-0.3, 0, -0.9); R.armL.e.rotation.x = -1.3; R.armR.e.rotation.x = -1.3;
          paper.position.set(0, 0.2, 0.22); paper.rotation.set(0, 0, 0); paper.visible = true;
          bubbles.forEach(function (bb, i) {
            var p = (rt * 0.35 + i / 3) % 1;
            bb.visible = true; bb.position.set(0.9 + p * 0.3, 1.1 + p * 0.9, 0.1); bb.scale.setScalar(0.5 + p);
          });
          return;
        }
        bubbles.forEach(function (bb) { bb.visible = false; });
        // 跳ね起きて両腕を左右へ伸ばす
        var up = K.easeOut(s / 0.45);
        R.setFace('surprise');
        R.hips.rotation.set(-Math.PI / 2 * (1 - up), up * Math.PI / 2 * 0 , Math.PI / 2 * (1 - up));
        R.hips.position.set(0.15 * (1 - up), K.lerp(0.62, 0.55, up), 0);
        if (up >= 1) { R.hips.rotation.set(0, 0, 0); R.legL.h.rotation.x = -Math.PI / 2; R.legR.h.rotation.x = -Math.PI / 2; R.legL.k.rotation.x = Math.PI / 2; R.legR.k.rotation.x = Math.PI / 2; }
        var str = K.easeOut((s - 0.35) / 0.4);
        R.armL.s.rotation.set(0, 0, str * 1.55); R.armR.s.rotation.set(0, 0, -str * 1.55);
        R.armL.e.rotation.x = 0; R.armR.e.rotation.x = 0;
        R.head.rotation.set(-0.2, 0, 0);
        // 新聞が飛ぶ
        var pp = K.clamp(s / 1.2, 0, 1);
        paper.position.set(0, 0.2 + pp * 1.6, 0.22 + pp * 0.6); paper.rotation.set(pp * 5, pp * 3, pp * 2);
        paper.visible = pp < 1;
        if (n.inT === 'splash') drops.forEach(function (d, i) {
          var p2 = (t * 1.3 + i / 6) % 1; d.visible = s < 4;
          d.position.set((i - 2.5) * 0.06, 0.25 - p2 * 0.5, 0.2);
        });
        if (s > 2) R.setFace('sad');
      }
    };
  };

  A.seller = function () {
    var g = new T.Group();
    var R = person({ skin: '#f3cfae', shirt: '#e86a5e', pants: '#3e4a66', hair: '#5a3a24', shoes: '#2b2b2b' });
    g.add(R.g);
    // しま模様のシャツ
    var stripe = K.canvasTex(32, 64, function (c, w, h) { for (var i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e86a5e'; c.fillRect(0, i * h / 8, w, h / 8); } });
    var stMat = K.mat('#ffffff', { map: stripe, unique: true, r: 0.8 });
    R.chest.material = stMat;
    var cap = K.mesh(K.sph(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), K.mat('#2f6fc6'), 0, 0.22, 0, R.head);
    K.mesh(new T.CylinderGeometry(0.15, 0.15, 0.02, 16, 1, false, -Math.PI / 2, Math.PI), K.mat('#2f6fc6'), 0, 0.22, 0.14, R.head).scale.z = 0.8;
    R.armR.s.rotation.x = -2.2; R.armR.e.rotation.x = -0.3;
    var bunch = K.group(g, 0, 0, 0);
    var cols = ['#e5394a', '#f6c636', '#2f9be0', '#49c27a', '#b479f2', '#ff8c42'];
    var balls = [];
    for (var b = 0; b < 6; b++) {
      var a = b / 6 * Math.PI * 2;
      var bp = new T.Vector3(Math.cos(a) * 0.3, 2.9 + (b % 2) * 0.25, Math.sin(a) * 0.3);
      var bm = K.mesh(K.sph(0.24, 16, 12), K.mat(cols[b], { r: 0.25 }), bp.x, bp.y, bp.z, bunch);
      bm.scale.y = 1.15;
      balls.push({ m: bm, p: bp });
    }
    var strG = new T.BufferGeometry(); var sp = new Float32Array(6 * 6); strG.setAttribute('position', new T.BufferAttribute(sp, 3));
    var strings = new T.LineSegments(strG, new T.LineBasicMaterial({ color: '#f2f2f2' })); g.add(strings);
    var lunch = K.mesh(K.rbox(0.3, 0.22, 0.22, 0.06, 2), K.mat('#f4e2b0', { r: 0.8 }), 0, 0, 0, g);
    K.mesh(new T.BoxGeometry(0.31, 0.04, 0.05), K.mat('#d8433a'), 0, 0.06, 0, lunch, false);
    var hand = new T.Vector3();
    return {
      g: g, R: R, headAnchor: R.top,
      update: function (n, t, env) {
        var f = env.flight(n.idx), s = since(n, t), rt = env.rt;
        R.armR.hand.getWorldPosition(hand); g.worldToLocal(hand);
        var bx = 0, by = 0, bz = 0, release = 0;
        R.setFace('calm'); R.stand(); R.armR.s.rotation.x = -2.2; R.armL.s.rotation.x = 0; R.armL.s.rotation.z = 0;
        if (n.state === 'active') {
          R.setFace('surprise');
          R.hips.position.y = 0.9 + Math.sin(K.clamp(s / 0.4, 0, 1) * Math.PI) * 0.2;
        }
        if (n.state === 'done' && f) {
          var p = prog(f, t), d = fdist(f);
          release = 1; bz = d * K.ease(p); by = p * 2.0 + Math.max(0, t - f.t1) * 0.9; bx = 0;
          R.setFace('sad'); R.armR.s.rotation.x = -2.8; R.armL.s.rotation.x = -2.6; R.armL.s.rotation.z = 0.2;
        }
        balls.forEach(function (B, i) {
          var sway = Math.sin(rt * 1.3 + i) * 0.05;
          B.m.position.set(B.p.x + sway + bx, B.p.y + by, B.p.z + bz);
          B.m.visible = !(release && by > 7);
        });
        var knot = release ? new T.Vector3(bx, 1.9 + by, bz) : hand;
        for (var j = 0; j < 6; j++) {
          sp[j * 6] = knot.x; sp[j * 6 + 1] = knot.y; sp[j * 6 + 2] = knot.z;
          sp[j * 6 + 3] = balls[j].m.position.x; sp[j * 6 + 4] = balls[j].m.position.y - 0.27; sp[j * 6 + 5] = balls[j].m.position.z;
        }
        strG.attributes.position.needsUpdate = true;
        if (release && f) {
          var p2 = prog(f, t);
          if (p2 < 0.85) lunch.position.set(bx, 1.75 + by, bz);
          else { var q = (p2 - 0.85) / 0.15; lunch.position.set(bx, K.lerp(1.75 + by, 0.12, K.easeIn(q)), fdist(f)); }
          if (p2 >= 1) lunch.position.set(0, 0.12, fdist(f));
          lunch.rotation.y = p2 * 4;
        } else { lunch.position.set(hand.x, hand.y - 0.15, hand.z); lunch.rotation.set(0, 0, 0); }
      }
    };
  };

  A.painter = function () {
    var g = new T.Group();
    var R = person({ skin: '#d9a77f', shirt: '#f1ede3', pants: '#2f3a4a', hair: '#1f1a16', shoes: '#6b4a2e' });
    g.add(R.g); R.g.position.z = -0.45;
    var beret = K.mesh(K.sph(0.22, 16, 10), K.mat('#a8323c'), 0.03, 0.31, 0, R.head); beret.scale.set(1.05, 0.32, 1.05); beret.rotation.z = 0.2;
    K.mesh(K.sph(0.03, 6, 4), K.mat('#a8323c'), 0.05, 0.39, 0, R.head);
    // 絵の具のしみ
    [['#e5394a', 0.1, 0.35], ['#2f9be0', -0.12, 0.2], ['#f6c636', 0.05, 0.12]].forEach(function (c) {
      K.mesh(K.sph(0.04, 8, 6), K.mat(c[0]), c[1], c[2], 0.2, R.torso, false).scale.z = 0.3;
    });
    var pal = K.mesh(K.cyl(0.16, 0.16, 0.02, 16), K.mat('#c79a5f'), 0, -0.33, 0.08, R.armL.e);
    pal.rotation.x = Math.PI / 2 - 0.4;
    R.armL.s.rotation.x = -0.9; R.armL.e.rotation.x = -0.8;
    R.armR.s.rotation.x = -1.1; R.armR.e.rotation.x = -0.6;
    var brush = K.mesh(K.cyl(0.012, 0.012, 0.3, 5), K.mat('#7a4a2a'), 0, -0.36, 0.08, R.armR.e); brush.rotation.x = 1.2;
    // イーゼルとキャンバス
    var ePiv = K.group(g, 0, 0, 0.75);
    var easel = K.group(ePiv, 0, 0, -0.35);
    var wood = K.mat('#a7794b');
    [-0.3, 0.3].forEach(function (x) { var l = K.mesh(K.cyl(0.025, 0.025, 1.7, 6), wood, x, 0.85, 0.05, easel); l.rotation.z = -x * 0.25; l.rotation.x = -0.12; });
    var back = K.mesh(K.cyl(0.025, 0.025, 1.6, 6), wood, 0, 0.8, -0.3, easel); back.rotation.x = 0.35;
    var pic = K.canvasTex(128, 100, function (c, w, h) {
      var gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd0f5'); gr.addColorStop(0.6, '#e8f3fb'); gr.addColorStop(0.61, '#79b856'); gr.addColorStop(1, '#4e8a3a');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(96, 22, 12, 0, 7); c.fill();
      c.fillStyle = '#3c7a35'; c.beginPath(); c.arc(30, 58, 16, 0, 7); c.fill(); c.fillStyle = '#7b5636'; c.fillRect(27, 62, 6, 18);
      c.fillStyle = '#2f6a4f'; c.fillRect(70, 62, 10, 16);
    });
    var canvas = K.mesh(K.rbox(0.8, 0.62, 0.04, 0.01, 1), K.mat('#ffffff', { map: pic, unique: true, r: 0.9 }), 0, 1.25, 0.1, easel);
    canvas.rotation.x = -0.12;
    K.mesh(new T.BoxGeometry(0.8, 0.04, 0.12), wood, 0, 0.92, 0.12, easel);
    var splats = [];
    [['#e5394a', -0.06, 0.2], ['#2f9be0', 0.07, 0.15], ['#f6c636', 0.0, 0.1], ['#49c27a', 0.09, 0.24]].forEach(function (c) {
      var sm = K.mesh(K.sph(0.035, 8, 6), K.mat(c[0], { r: 0.3 }), c[1], c[2], 0.18, R.head, false); sm.scale.z = 0.4; sm.visible = false; splats.push(sm);
    });
    return {
      g: g, R: R, headAnchor: R.top,
      update: function (n, t, env) {
        var s = since(n, t), rt = env.rt;
        if (n.state === 'idle') {
          R.setFace('calm'); ePiv.rotation.x = 0;
          R.armR.s.rotation.x = -1.1 + Math.sin(rt * 2.2) * 0.15; R.armR.e.rotation.x = -0.6 + Math.sin(rt * 2.2 + 1) * 0.2;
          splats.forEach(function (sm) { sm.visible = false; });
          R.head.rotation.y = Math.sin(rt * 0.5) * 0.15;
          return;
        }
        var fall = K.easeIn(s / 0.7);
        ePiv.rotation.x = fall * 1.45;
        R.setFace('surprise');
        R.armR.s.rotation.x = -2.2; R.armL.s.rotation.x = -2.0;
        splats.forEach(function (sm, i) { sm.visible = s > 0.25 + i * 0.07; });
        R.head.rotation.y = 0;
        if (s > 2) R.setFace('sad');
      }
    };
  };

  A.dog = function () {
    var g = new T.Group();
    var R = person({ skin: '#f0c8a8', shirt: '#7b5ea8', pants: '#ddd3c2', hair: '#c4a070', shoes: '#ffffff' });
    g.add(R.g); R.g.position.z = -0.55;
    var hat = K.group(R.head, 0, 0.3, 0);
    K.mesh(K.cyl(0.3, 0.3, 0.02, 20), K.mat('#f2e2b0', { r: 0.9 }), 0, 0, 0, hat);
    K.mesh(K.cyl(0.17, 0.19, 0.14, 16), K.mat('#f2e2b0', { r: 0.9 }), 0, 0.07, 0, hat);
    K.mesh(K.cyl(0.192, 0.192, 0.04, 16), K.mat('#c94a5a'), 0, 0.03, 0, hat);
    R.armR.s.rotation.x = -0.7; R.armR.e.rotation.x = -0.5;
    // 犬
    var dog = K.group(g, 0, 0, 0.35);
    var fur = K.mat('#d8944a', { r: 0.9 }), cream = K.mat('#f6e7cf', { r: 0.9 });
    var dbody = K.mesh(K.cap(0.17, 0.42, 12), fur, 0, 0.42, 0, dog); dbody.rotation.x = Math.PI / 2;
    K.mesh(K.sph(0.15, 10, 8), cream, 0, 0.36, 0.12, dog).scale.set(0.9, 0.8, 1.2);
    var dhead = K.group(dog, 0, 0.62, 0.33);
    K.mesh(K.sph(0.16, 14, 12), fur, 0, 0, 0, dhead);
    K.mesh(K.sph(0.09, 10, 8), cream, 0, -0.04, 0.12, dhead).scale.set(1, 0.8, 1.1);
    K.mesh(K.sph(0.035, 8, 6), K.mat('#1b1714'), 0, -0.01, 0.22, dhead);
    [1, -1].forEach(function (s) {
      K.mesh(new T.ConeGeometry(0.06, 0.13, 6), fur, s * 0.08, 0.15, -0.02, dhead).rotation.z = -s * 0.25;
      K.mesh(K.sph(0.022, 6, 5), K.mat('#1b1714'), s * 0.06, 0.04, 0.13, dhead, false);
    });
    var tongue = K.mesh(K.rbox(0.05, 0.015, 0.08, 0.007, 1), K.mat('#e86a7a'), 0, -0.1, 0.17, dhead, false);
    var tail = K.mesh(K.tor(0.08, 0.035, 6, 12, Math.PI * 1.3), fur, 0, 0.62, -0.3, dog); tail.rotation.y = Math.PI / 2;
    var dlegs = [];
    [[0.09, 0.2], [-0.09, 0.2], [0.09, -0.2], [-0.09, -0.2]].forEach(function (p) {
      var lg = K.group(dog, p[0], 0.32, p[1]);
      K.mesh(K.cap(0.045, 0.2, 8), fur, 0, -0.14, 0, lg); dlegs.push(lg);
    });
    K.mesh(K.tor(0.09, 0.018, 6, 14), K.mat('#d8433a'), 0, 0.55, 0.27, dog).rotation.x = Math.PI / 2 - 0.4;
    var leashG = new T.BufferGeometry(); leashG.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(3 * 9), 3));
    var leash = new T.Line(leashG, new T.LineBasicMaterial({ color: '#d8433a' })); g.add(leash);
    g.traverse(function (m) { if (m.isMesh) m.castShadow = true; });
    var hp = new T.Vector3(), cp = new T.Vector3();
    return {
      g: g, R: R, headAnchor: R.top,
      update: function (n, t, env) {
        var f = env.flight(n.idx), s = since(n, t), rt = env.rt;
        var dz = 0.35, oz = -0.55, run = 0;
        R.stand(); R.setFace('calm'); hat.position.set(0, 0.3, 0); hat.rotation.set(0, 0, 0);
        R.torso.rotation.x = 0;
        if (n.state === 'idle') {
          tail.rotation.z = Math.sin(rt * 9) * 0.5;
          dhead.rotation.x = Math.sin(rt * 1.3) * 0.1;
          dlegs.forEach(function (l) { l.rotation.x = 0; });
          tongue.visible = true;
        } else {
          var d = f ? fdist(f) - (f.blocked ? 0.95 : 0) : 0, p = f ? prog(f, t) : 0;
          if (n.state === 'active') { dog.position.y = Math.abs(Math.sin(s * 14)) * 0.15; run = 0; }
          else { run = p < 1 ? 1 : 0; dz = 0.35 + d * p; oz = -0.55 + d * Math.max(0, p - 0.08) * 0.95; dog.position.y = run ? Math.abs(Math.sin(t * 22)) * 0.08 : 0; }
          dlegs.forEach(function (l, i) { l.rotation.x = Math.sin(t * 22 + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0)) * 0.8 * (run || n.state === 'active' ? 1 : 0); });
          tail.rotation.z = Math.sin(t * 20) * 0.7;
          R.setFace('surprise');
          if (run) {
            R.run(t * 18, 0.9);
            R.armR.s.rotation.x = -1.6; R.armR.e.rotation.x = 0; R.torso.rotation.x = 0.35;
          }
          // 帽子が飛ぶ
          var hk = K.clamp((t - (n.tEmit > 0 ? n.tEmit : t)) / 1.0, 0, 1);
          if (n.state === 'done') { hat.position.set(0.3 * hk, 0.3 + Math.sin(hk * Math.PI) * 0.8 - hk * 0.9, -0.5 * hk - (oz - -0.55) * hk * 0.6); hat.rotation.set(hk * 4, 0, hk * 2); }
        }
        dog.position.z = dz; R.g.position.z = oz;
        R.armR.hand.getWorldPosition(hp); g.worldToLocal(hp);
        cp.set(0, 0.55, dz + 0.27);
        var pa = leash.geometry.attributes.position;
        for (var k = 0; k < 9; k++) {
          var u = k / 8;
          pa.setXYZ(k, K.lerp(hp.x, cp.x, u), K.lerp(hp.y, cp.y, u) - Math.sin(u * Math.PI) * (run ? 0.02 : 0.25), K.lerp(hp.z, cp.z, u));
        }
        pa.needsUpdate = true;
      }
    };
  };

  A.vendor = function () {
    var g = new T.Group();
    var cart = K.group(g, 0, 0, 0.15);
    var white = K.mat('#f7f4ee', { r: 0.5 }), pink = K.mat('#f39ab5', { r: 0.5 });
    K.mesh(K.rbox(1.2, 0.7, 0.7, 0.08, 2), white, 0, 0.75, 0, cart);
    K.mesh(new T.BoxGeometry(1.21, 0.16, 0.71), pink, 0, 0.62, 0, cart);
    K.mesh(K.rbox(1.25, 0.06, 0.75, 0.02, 1), K.mat('#9bd3e8', { r: 0.3, m: 0.3 }), 0, 1.12, 0, cart);
    var wheels = [];
    [[-0.45, 0.3], [0.45, 0.3], [-0.45, -0.3], [0.45, -0.3]].forEach(function (w) {
      var wh = K.mesh(K.cyl(0.18, 0.18, 0.08, 14), K.mat('#333'), w[0], 0.18, w[1], cart); wh.rotation.x = Math.PI / 2; wh.rotation.z = Math.PI / 2; wheels.push(wh);
    });
    K.mesh(K.cyl(0.02, 0.02, 1.3, 6), K.mat('#888'), 0, 1.75, 0, cart);
    var umb = K.mesh(new T.ConeGeometry(0.85, 0.35, 12, 1, true), K.mat('#f6c636', { side: true }), 0, 2.45, 0, cart);
    K.mesh(new T.ConeGeometry(0.855, 0.35, 12, 1, true, 0, Math.PI / 6), K.mat('#e5394a', { side: true }), 0, 2.45, 0, cart, false);
    var scoops = [];
    [['#f6e7cf', -0.3], ['#f39ab5', 0], ['#8a5a3a', 0.3]].forEach(function (c) {
      var cone = K.group(cart, c[1], 1.15, 0.1);
      K.mesh(new T.ConeGeometry(0.07, 0.22, 10), K.mat('#d9a35a'), 0, 0.11, 0, cone).rotation.x = Math.PI;
      var sc = K.mesh(K.sph(0.09, 10, 8), K.mat(c[0], { r: 0.6 }), 0, 0.26, 0, cone);
      scoops.push({ g: cone, s: sc });
    });
    var R = person({ skin: '#f1c9a5', shirt: '#ffffff', pants: '#3c4250', shoes: '#2b2b2b', sleeve: true });
    g.add(R.g); R.g.position.z = -0.6;
    var hat = K.mesh(K.cyl(0.17, 0.15, 0.22, 16), white, 0, 0.36, 0, R.head);
    K.mesh(K.sph(0.19, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 0.42, 0, R.head).scale.y = 0.5;
    R.armL.s.rotation.x = -1.2; R.armR.s.rotation.x = -1.2; R.armL.e.rotation.x = -0.3; R.armR.e.rotation.x = -0.3;
    return {
      g: g, R: R, headAnchor: R.top,
      update: function (n, t, env) {
        var f = env.flight(n.idx), s = since(n, t), rt = env.rt;
        var cz = 0.15, pz = -0.6;
        R.stand(); R.setFace('calm');
        R.armL.s.rotation.x = -1.2; R.armR.s.rotation.x = -1.2;
        scoops.forEach(function (sc) { sc.s.position.set(0, 0.26, 0); });
        if (n.state !== 'idle') {
          var d = f ? fdist(f) - (f.blocked ? 1.0 : 0) : 0, p = f ? prog(f, t) : 0;
          if (n.state === 'done') { cz = 0.15 + d * K.easeIn(p); pz = -0.6 + d * Math.max(0, p - 0.15) * 0.9; }
          wheels.forEach(function (w) { w.rotation.y = -cz / 0.18; });
          R.setFace('surprise');
          if (n.state === 'done' && p < 1) { R.run(t * 16, 1); R.armL.s.rotation.x = -1.8; R.armR.s.rotation.x = -1.8; }
          scoops.forEach(function (sc, i) {
            var k = K.clamp((s - 0.1 - i * 0.12) / 0.9, 0, 1);
            sc.s.position.set((i - 1) * k * 0.6, 0.26 + Math.sin(k * Math.PI) * 1.2 - k * 1.38, -k * (0.4 + i * 0.2) * 1);
          });
          if (s > 2.5) R.setFace('sad');
        }
        cart.position.z = cz; R.g.position.z = pz;
      }
    };
  };

  A.jogger = function () {
    var g = new T.Group();
    var R = person({ skin: '#c98d68', shirt: '#2fa36b', pants: '#2fa36b', hair: '#1f1a16', shoes: '#f5f5f5', sleeve: true });
    g.add(R.g);
    K.mesh(K.tor(0.19, 0.025, 6, 20), K.mat('#ffffff'), 0, 0.23, 0, R.head).rotation.x = Math.PI / 2 - 0.15;
    for (var i = 0; i < 2; i++) K.mesh(new T.BoxGeometry(0.02, 0.5, 0.02), K.mat('#ffffff'), (i ? -1 : 1) * 0.2, 0.3, 0.12, R.torso, false);
    var bottle = K.group(g, 0, 0, 0);
    K.mesh(K.cyl(0.06, 0.06, 0.24, 12), K.mat('#7cc8f0', { r: 0.2, t: 0.85 }), 0, 0, 0, bottle).rotation.z = 0;
    K.mesh(K.cyl(0.035, 0.035, 0.05, 10), K.mat('#2f6fc6'), 0, 0.14, 0, bottle);
    var hp = new T.Vector3();
    return {
      g: g, R: R, headAnchor: R.top,
      update: function (n, t, env) {
        var f = env.flight(n.idx), s = since(n, t), rt = env.rt;
        R.stand(); R.setFace('calm'); R.torso.rotation.set(0, 0, 0); R.head.rotation.set(0, 0, 0);
        if (n.state === 'idle') {
          R.run(rt * 9, 0.55);
          R.armR.hand.getWorldPosition(hp); g.worldToLocal(hp);
          bottle.position.copy(hp); bottle.position.y -= 0.05; bottle.rotation.set(0, 0, 0);
          return;
        }
        R.setFace('surprise');
        var jump = Math.sin(K.clamp(s / 0.4, 0, 1) * Math.PI) * 0.25;
        R.hips.position.y = 0.9 + jump;
        R.armL.s.rotation.set(-2.4, 0, 0.3); R.armR.s.rotation.set(-2.4, 0, -0.3);
        R.head.rotation.y = s > 0.6 ? 0.8 : 0;
        if (f && n.state === 'done') {
          var p = prog(f, t), d = fdist(f) - (f.blocked ? 0.85 : 0);
          // ボトルは進行方向（体の +Z）へ転がる
          bottle.position.set(0, 0.07, 0.3 + d * K.easeOut(p));
          bottle.rotation.set(Math.PI / 2, 0, 0); bottle.rotation.x = Math.PI / 2 + p * 20;
          bottle.children[0].rotation.z = 0;
        } else { bottle.position.set(0.1, 0.6 - K.clamp(s / 0.5, 0, 1) * 0.53, 0.25); bottle.rotation.set(Math.PI / 2 * K.clamp(s / 0.5, 0, 1), 0, 0); }
        if (s > 2) R.setFace('sad');
      }
    };
  };

  A.fountain = function () {
    var g = new T.Group();
    var stone = K.mat('#cfc8bb', { r: 0.85 });
    K.mesh(K.cyl(0.95, 1.0, 0.45, 28), stone, 0, 0.22, 0, g);
    var water = K.mesh(K.cyl(0.82, 0.82, 0.04, 28), K.mat('#5ab4de', { r: 0.1, t: 0.85 }), 0, 0.43, 0, g, false);
    K.mesh(K.cyl(0.14, 0.2, 0.9, 14), stone, 0, 0.8, 0, g);
    K.mesh(K.cyl(0.42, 0.18, 0.18, 20), stone, 0, 1.25, 0, g);
    var jetMat = K.mat('#bfe6f7', { t: 0.55, r: 0.05, e: '#9fd8f0', ei: 0.15, unique: true });
    var jet = K.mesh(K.cyl(0.05, 0.09, 0.8, 10, true), jetMat, 0, 1.7, 0, g, false);
    var spr = [];
    for (var i = 0; i < 10; i++) { var d = K.mesh(K.sph(0.05, 6, 4), jetMat, 0, 0, 0, g, false); spr.push(d); }
    return {
      g: g, headAnchor: null,
      update: function (n, t, env) {
        var s = since(n, t), rt = env.rt;
        var boost = n.state === 'active' ? 1 + K.ease(s / 0.5) * 2.5 : n.state === 'done' ? Math.max(1, 3.5 - (t - n.tEmit) * 2) : 1;
        jet.scale.set(1, boost, 1); jet.position.y = 1.3 + 0.4 * boost;
        spr.forEach(function (d, i) {
          var p = (rt * 0.9 + i / 10) % 1, a = i / 10 * Math.PI * 2;
          d.position.set(Math.cos(a) * p * 0.5, 1.3 + 0.8 * boost * (1 - (2 * p - 1) * (2 * p - 1)), Math.sin(a) * p * 0.5);
        });
        water.position.y = 0.43 + Math.sin(rt * 3) * 0.005;
      }
    };
  };

  A.start = function () {
    var g = new T.Group();
    var wood = K.mat('#c48a52', { r: 0.8 });
    var ramp = K.mesh(K.rbox(1.6, 0.08, 0.6, 0.02, 1), wood, -0.1, 0.55, 0, g); ramp.rotation.z = -0.32;
    K.mesh(K.rbox(0.12, 1.0, 0.6, 0.02, 1), wood, -0.8, 0.5, 0, g);
    [-0.32, 0.32].forEach(function (z) { var r2 = K.mesh(K.rbox(1.6, 0.14, 0.04, 0.01, 1), K.mat('#8a5a35'), -0.1, 0.62, z, g); r2.rotation.z = -0.32; });
    var gate = K.mesh(K.rbox(0.05, 0.3, 0.5, 0.01, 1), K.mat('#d8433a'), -0.25, 0.9, 0, g);
    K.mesh(K.cyl(0.02, 0.02, 1.4, 6), K.mat('#dcdcdc'), -0.85, 1.4, 0.25, g);
    var flag = K.mesh(new T.PlaneGeometry(0.5, 0.32, 6, 1), K.mat('#2fa36b', { side: true }), -0.6, 1.9, 0.25, g);
    var ballG = K.group(g, -0.55, 1.0, 0); ballG.userData.proj = true;
    var ball = K.mesh(K.sph(0.26, 18, 14), K.mat('#d8433a', { r: 0.3 }), 0, 0, 0, ballG);
    K.mesh(K.tor(0.26, 0.03, 6, 20), K.mat('#ffffff'), 0, 0, 0, ballG).rotation.y = Math.PI / 2;
    var ring = K.mesh(K.tor(0.95, 0.05, 8, 40), K.mat('#ffe27a', { e: '#ffd23c', ei: 0.8, t: 0.85 }), 0, 0.08, 0, g, false);
    ring.rotation.x = Math.PI / 2;
    return {
      g: g, ring: ring,
      update: function (n, t, env) {
        var f = env.flight(n.idx), rt = env.rt;
        var fp = flag.geometry.attributes.position;
        for (var i = 0; i < fp.count; i++) { var x = fp.getX(i); fp.setZ(i, Math.sin(rt * 6 + x * 8) * 0.04 * (x + 0.25)); }
        fp.needsUpdate = true;
        ring.visible = n.state === 'idle' && env.mode === 'edit';
        ring.scale.setScalar(1 + Math.sin(rt * 4) * 0.06);
        if (n.state === 'idle') { ballG.position.set(-0.55, 1.0, 0); gate.position.y = 0.9; return; }
        gate.position.y = 1.25;
        var s = since(n, t);
        if (n.state === 'active') { var k = K.easeIn(s / 0.45); ballG.position.set(K.lerp(-0.55, 0.6, k), K.lerp(1.0, 0.3, k), 0); ballG.rotation.z = -k * 4; return; }
        if (f) {
          var p = prog(f, t), d = fdist(f) - (f.blocked ? 0.8 : 0);
          ballG.position.set(0.6 + (d - 0.6) * p, 0.27, 0); ballG.rotation.z = -4 - ballG.position.x / 0.26;
        }
      }
    };
  };

  function make(kind, ctx) {
    var a = A[kind](ctx || {});
    a.g.traverse(function (m) { if (m.isMesh) m.castShadow = true; });
    return a;
  }
  window.PEOPLE = { make: make, trashCan: trashCan, litterPiece: litterPiece, person: person };
})();
