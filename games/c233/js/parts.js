/* 仕掛け部品16種の立体模型と動き。どれも +X が「前」（出力の向き）。 */
(function () {
  'use strict';
  var T = THREE, K = window.K, S = 2;

  function proj(m) { m.userData.proj = true; return m; }
  function flightOf(env, n) { return env.flight(n.idx); }
  function prog(f, t) { return f ? K.clamp((t - f.t0) / Math.max(0.001, f.t1 - f.t0), 0, 1) : 0; }
  function fdist(f) { return f ? Math.max(Math.abs(f.tx - f.fx), Math.abs(f.tz - f.fz)) * S : 0; }
  function since(n, t) { return n.tFire >= 0 ? t - n.tFire : -1; }

  function beachBall(r) {
    var g = K.sph(r, 24, 16);
    var cols = ['#e8423f', '#ffffff', '#2f7fd6', '#ffffff', '#f6c636', '#ffffff'];
    var c = [], p = g.attributes.position, cc = new T.Color();
    for (var i = 0; i < p.count; i++) {
      var a = Math.atan2(p.getZ(i), p.getX(i)) + Math.PI;
      var y = p.getY(i) / r;
      cc.set(Math.abs(y) > 0.93 ? '#ffffff' : cols[Math.floor(a / (Math.PI * 2) * 6) % 6]);
      c.push(cc.r, cc.g, cc.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    var m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 });
    return new T.Mesh(g, m);
  }
  function stool(parent, h, top) {
    var wood = K.mat('#b98552', { r: 0.8 });
    K.mesh(K.rbox(top || 0.8, 0.08, top || 0.8, 0.02, 1), wood, 0, h, 0, parent);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      K.mesh(K.cyl(0.035, 0.04, h, 6), wood, s[0] * (top || 0.8) * 0.38, h / 2, s[1] * (top || 0.8) * 0.38, parent);
    });
  }
  function rollBody(body, n, t, env, r, baseY, spin) {
    var f = flightOf(env, n);
    if (!f || n.state !== 'done') { body.position.x = 0; return; }
    var p = prog(f, t), d = fdist(f) - (f.blocked ? 0.9 : 0);
    var x = d * p;
    if (f.blocked && p >= 1) { var bt = t - f.t1; x = d - Math.sin(Math.min(bt, 0.5) / 0.5 * Math.PI) * 0.25 - Math.min(bt, 0.5) * 0.4; }
    body.position.x = x;
    body.position.y = baseY;
    if (spin !== false) body.rotation.z = -x / r;
  }
  function jumpBody(body, n, t, env, x0, y0, h, endY) {
    var f = flightOf(env, n);
    if (!f || n.state !== 'done') { body.position.set(x0, y0, 0); body.rotation.set(0, 0, 0); return 0; }
    var p = prog(f, t), d = fdist(f);
    body.position.x = K.lerp(x0, d, p);
    body.position.y = K.lerp(y0, endY == null ? 0.2 : endY, p) + Math.sin(p * Math.PI) * h;
    body.rotation.z = -p * Math.PI * 2;
    return p;
  }

  var B = {};

  B.domino = function () {
    var g = new T.Group(), tiles = [];
    var cols = ['#f4efe4', '#d9473b', '#f4efe4', '#2f6fc6'];
    for (var i = 0; i < 4; i++) {
      var piv = K.group(g, -0.62 + i * 0.4 + 0.07, 0, 0);
      var tile = K.mesh(K.rbox(0.14, 0.9, 0.5, 0.03, 1), K.mat(cols[i], { r: 0.35 }), -0.07, 0.45, 0, piv);
      for (var d = 0; d < 3; d++) K.mesh(K.cyl(0.035, 0.035, 0.02, 8), K.mat('#1d1d1d'), 0.075, 0.25 + d * 0.2, (d - 1) * 0.12, tile, false).rotation.z = Math.PI / 2;
      tiles.push(piv);
    }
    K.mesh(K.rbox(1.7, 0.04, 0.62, 0.02, 1), K.mat('#7d5a3c'), 0, 0.02, 0, g);
    return { g: g, update: function (n, t) {
      var s = since(n, t);
      tiles.forEach(function (p, i) {
        var a = s < 0 ? 0 : K.easeIn((s - i * 0.17) / 0.26);
        p.rotation.z = -a * (i === 3 ? 1.52 : 1.12);
      });
    } };
  };

  B.boxes = function () {
    var g = new T.Group(), piv = K.group(g, 0.5, 0, 0);
    var card = K.mat('#c79a5f', { r: 0.95 }), tape = K.mat('#e8d9a8', { r: 0.6 });
    var dims = [[1.0, 0.72, 0.9], [0.86, 0.62, 0.8], [0.72, 0.56, 0.7]], y = 0, boxes = [];
    dims.forEach(function (d, i) {
      var bxg = K.group(piv, -0.5 + (i % 2 ? 0.04 : 0), y + d[1] / 2, 0);
      K.mesh(K.rbox(d[0], d[1], d[2], 0.03, 1), card, 0, 0, 0, bxg);
      K.mesh(new T.BoxGeometry(d[0] + 0.01, 0.012, 0.16), tape, 0, d[1] / 2, 0, bxg, false);
      K.mesh(new T.BoxGeometry(0.16, d[1] + 0.01, d[2] + 0.01), tape, 0, 0, 0, bxg, false);
      K.mesh(new T.PlaneGeometry(0.28, 0.2), K.mat('#7a4f2e', { r: 1 }), d[0] / 2 + 0.006, 0.05, 0.18, bxg, false).rotation.y = Math.PI / 2;
      y += d[1]; boxes.push(bxg);
    });
    var base = boxes.map(function (b) { return b.position.clone(); });
    return { g: g, update: function (n, t) {
      var s = since(n, t), a = s < 0 ? 0 : K.easeIn(s / 0.75);
      piv.rotation.z = -a * 1.5;
      boxes.forEach(function (b, i) {
        b.position.copy(base[i]);
        if (s > 0.55) { var k = K.easeOut((s - 0.55) / 0.5); b.position.y += i * k * 0.5; b.rotation.z = -k * i * 0.5; }
      });
    } };
  };

  B.ball = function () {
    var g = new T.Group();
    var ramp = K.mesh(new T.CylinderGeometry(0.0, 0.5, 0.36, 3, 1), K.mat('#c48a52'), -0.2, 0.18, 0, g);
    ramp.rotation.y = Math.PI / 6 + Math.PI; ramp.scale.set(1.2, 1, 1.4);
    var body = K.group(g, 0, 0.42, 0);
    var ball = beachBall(0.4); ball.castShadow = true; body.add(ball); proj(body);
    return { g: g, update: function (n, t, env) {
      rollBody(body, n, t, env, 0.4, 0.42);
      if (n.state === 'active') body.position.x = Math.sin(since(n, t) * 40) * 0.02;
    } };
  };

  B.tire = function () {
    var g = new T.Group();
    K.mesh(new T.BoxGeometry(0.3, 0.16, 0.5), K.mat('#8b6a45'), -0.45, 0.08, 0, g);
    var body = K.group(g, 0, 0.5, 0); proj(body);
    var tire = K.mesh(K.tor(0.36, 0.15, 10, 24), K.mat('#2a2a2c', { r: 0.9 }), 0, 0, 0, body);
    for (var i = 0; i < 14; i++) {
      var a = i / 14 * Math.PI * 2;
      var tr = K.mesh(new T.BoxGeometry(0.08, 0.06, 0.32), K.mat('#1b1b1d'), Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0, body, false);
      tr.rotation.z = a;
    }
    K.mesh(K.cyl(0.24, 0.24, 0.16, 16), K.mat('#b8bfc6', { r: 0.3, m: 0.7 }), 0, 0, 0, body).rotation.x = Math.PI / 2;
    return { g: g, update: function (n, t, env) { rollBody(body, n, t, env, 0.5, 0.5); } };
  };

  B.skate = function () {
    var g = new T.Group(), body = K.group(g, 0, 0.12, 0); proj(body);
    var deck = K.mesh(K.rbox(1.35, 0.06, 0.42, 0.03, 2), K.mat('#ef6b3a', { r: 0.5 }), 0, 0.12, 0, body);
    K.mesh(new T.BoxGeometry(1.2, 0.005, 0.34), K.mat('#262626', { r: 1 }), 0, 0.153, 0, body, false);
    var wheels = [];
    [[-0.45, -0.15], [-0.45, 0.15], [0.45, -0.15], [0.45, 0.15]].forEach(function (w) {
      var wh = K.mesh(K.cyl(0.07, 0.07, 0.07, 12), K.mat('#f2e9c9', { r: 0.5 }), w[0], 0.0, w[1], body);
      wh.rotation.x = Math.PI / 2; wheels.push(wh);
    });
    [-0.45, 0.45].forEach(function (x) { K.mesh(new T.BoxGeometry(0.08, 0.05, 0.36), K.mat('#a7adb3', { m: 0.7, r: 0.3 }), x, 0.06, 0, body); });
    deck.rotation.z = 0;
    return { g: g, update: function (n, t, env) {
      rollBody(body, n, t, env, 0.07, 0.12, false);
      wheels.forEach(function (w) { w.rotation.y = -body.position.x / 0.07; });
    } };
  };

  B.spring = function () {
    var g = new T.Group();
    K.mesh(K.rbox(1.0, 0.1, 1.0, 0.03, 1), K.mat('#9c7048'), 0, 0.05, 0, g);
    var pts = [];
    for (var i = 0; i <= 120; i++) { var a = i / 120 * Math.PI * 2 * 6; pts.push(new T.Vector3(Math.cos(a) * 0.3, 0.1 + i / 120 * 0.5, Math.sin(a) * 0.3)); }
    var coilG = K.group(g, 0, 0, 0);
    K.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 200, 0.03, 6, false), K.mat('#c9ced3', { m: 0.8, r: 0.25 }), 0, 0, 0, coilG);
    var top = K.mesh(K.rbox(0.8, 0.07, 0.8, 0.02, 1), K.mat('#e3b45a'), 0, 0.64, 0, g);
    var bag = proj(K.mesh(K.rbox(0.42, 0.24, 0.36, 0.1, 2), K.mat('#c8413a', { r: 0.9 }), 0, 0.8, 0, g));
    return { g: g, update: function (n, t, env) {
      var s = since(n, t);
      var sq = n.state === 'active' ? 1 - K.ease(s / 0.3) * 0.5 : n.state === 'done' ? 1 + Math.sin(Math.min(t - n.tEmit, 0.6) * 18) * 0.25 * (1 - Math.min(t - n.tEmit, 0.6) / 0.6) : 1;
      coilG.scale.y = sq; top.position.y = 0.1 + 0.54 * sq;
      if (n.state === 'done') jumpBody(bag, n, t, env, 0, 0.8, 1.6, 0.15);
      else { bag.position.set(0, top.position.y + 0.16, 0); bag.rotation.set(0, 0, 0); }
    } };
  };

  B.seesaw = function () {
    var g = new T.Group();
    var ful = K.mesh(new T.CylinderGeometry(0.0, 0.32, 0.5, 3), K.mat('#8a5a35'), 0, 0.25, 0, g);
    ful.rotation.x = Math.PI / 2; ful.rotation.y = 0; ful.scale.set(1, 1.6, 1);
    ful.rotation.set(Math.PI / 2, 0, 0); ful.position.y = 0.25;
    var tri = K.mesh(new T.CylinderGeometry(0.34, 0.34, 0.55, 3), K.mat('#8a5a35'), 0, 0.22, 0, g);
    tri.rotation.set(Math.PI / 2, 0, Math.PI / 2 + Math.PI / 6 * 3);
    ful.visible = false;
    var plankP = K.group(g, 0, 0.48, 0);
    K.mesh(K.rbox(1.85, 0.08, 0.42, 0.03, 1), K.mat('#d8a462', { r: 0.7 }), 0, 0, 0, plankP);
    K.mesh(K.rbox(0.3, 0.2, 0.42, 0.04, 1), K.mat('#6d4b2e'), 0.82, 0.12, 0, plankP);
    var bag = proj(K.mesh(K.rbox(0.36, 0.22, 0.32, 0.09, 2), K.mat('#3a7fc8', { r: 0.9 }), -0.75, 0.3, 0, g));
    var tilt0 = -0.28;
    return { g: g, update: function (n, t, env) {
      var s = since(n, t);
      var a = n.state === 'idle' ? tilt0 : K.lerp(tilt0, -tilt0, K.ease(s / 0.25));
      plankP.rotation.z = -a;
      if (n.state === 'done') jumpBody(bag, n, t, env, -0.75, 0.75, 2.4, 0.14);
      else { bag.position.set(-0.75, 0.48 + Math.sin(a) * 0.75 + 0.16, 0); bag.rotation.set(0, 0, -a); }
    } };
  };

  B.balloon = function () {
    var g = new T.Group();
    var bag = proj(K.mesh(K.rbox(0.38, 0.3, 0.34, 0.12, 2), K.mat('#8d6b45', { r: 1 }), 0, 0.15, 0, g));
    var bal = proj(K.group(g, 0, 1.9, 0));
    var bm = K.mesh(K.sph(0.42, 20, 16), K.mat('#e5394a', { r: 0.25 }), 0, 0, 0, bal); bm.scale.set(1, 1.18, 1);
    K.mesh(new T.ConeGeometry(0.06, 0.1, 8), K.mat('#c42a3a'), 0, -0.52, 0, bal).rotation.x = Math.PI;
    K.mesh(K.sph(0.08, 8, 6), K.mat('#ffffff', { r: 0.1, t: 0.6 }), -0.14, 0.2, 0.3, bal, false);
    var strG = new T.BufferGeometry(); strG.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 1, 0], 3));
    var str = new T.Line(strG, new T.LineBasicMaterial({ color: '#f5f5f5' })); str.userData.proj = true; g.add(str);
    var peg = K.mesh(K.cyl(0.03, 0.03, 0.3, 6), K.mat('#7a5233'), 0.2, 0.15, 0.15, g);
    return { g: g, update: function (n, t, env) {
      var f = flightOf(env, n), s = since(n, t);
      var by = 1.9 + Math.sin(env.rt * 1.4 + 1) * 0.05, bx = 0;
      if (n.state === 'active') by = 1.9 + K.ease(s / 0.7) * 0.6;
      var bagX = 0, bagY = 0.15;
      if (n.state === 'done' && f) {
        var p = prog(f, t), d = fdist(f);
        bx = d * K.ease(p) ; by = 2.5 + p * 1.6;
        if (p < 0.82) { bagX = bx; bagY = by - 1.75; }
        else { var q2 = (p - 0.82) / 0.18; bagX = d; bagY = K.lerp(by - 1.75, 0.15, K.easeIn(q2)); }
        if (p >= 1) { var tt = t - f.t1; bx = d + tt * 0.6; by = 4.1 + tt * 1.2; }
      }
      bal.position.set(bx, by, 0); bal.rotation.z = Math.sin(env.rt * 1.1) * 0.08;
      bag.position.set(bagX, bagY, 0);
      var pa = str.geometry.attributes.position;
      var tied = !(n.state === 'done' && f && prog(f, t) >= 0.82);
      pa.setXYZ(0, tied ? bagX : bx, tied ? bagY + 0.12 : by - 1.2, 0); pa.setXYZ(1, bx, by - 0.5, 0); pa.needsUpdate = true;
      bal.visible = !(n.state === 'done' && f && t - f.t1 > 4);
      peg.visible = n.state === 'idle';
    } };
  };

  B.bucket = function () {
    var g = new T.Group();
    stool(g, 0.42, 0.7);
    var piv = K.group(g, 0.32, 0.46, 0);
    var bk = K.group(piv, -0.32, 0, 0);
    var metal = K.mat('#aab4bd', { m: 0.75, r: 0.35, side: true });
    K.mesh(new T.CylinderGeometry(0.31, 0.25, 0.5, 18, 1, true), metal, 0, 0.25, 0, bk);
    K.mesh(K.cyl(0.25, 0.25, 0.02, 18), metal, 0, 0.01, 0, bk);
    K.mesh(K.tor(0.31, 0.018, 6, 24), metal, 0, 0.5, 0, bk).rotation.x = Math.PI / 2;
    var water = K.mesh(K.cyl(0.29, 0.29, 0.02, 18), K.mat('#5ab4de', { r: 0.1, t: 0.85 }), 0, 0.42, 0, bk, false);
    var handle = K.mesh(K.tor(0.3, 0.012, 4, 20, Math.PI), K.mat('#6f767c', { m: 0.8 }), 0, 0.5, 0, bk);
    return { g: g, update: function (n, t) {
      var s = since(n, t);
      var a = n.state === 'idle' ? 0 : K.easeIn(s / 0.5) * 1.75;
      piv.rotation.z = -Math.min(a, 1.75);
      water.visible = s < 0.45;
      handle.rotation.z = Math.sin(t * 9) * 0.1 * (n.state === 'active' ? 1 : 0);
    } };
  };

  B.can = function () {
    var g = new T.Group();
    K.mesh(K.rbox(0.72, 0.36, 0.6, 0.03, 1), K.mat('#a7794b'), 0, 0.18, 0, g);
    var piv = K.group(g, 0.25, 0.36, 0);
    var c = K.group(piv, -0.25, 0, 0);
    var green = K.mat('#3c9a5f', { r: 0.4, m: 0.2 });
    K.mesh(K.cyl(0.26, 0.28, 0.46, 18), green, 0, 0.23, 0, c);
    var sp = K.mesh(K.cyl(0.035, 0.05, 0.72, 8), green, 0.42, 0.42, 0, c); sp.rotation.z = -0.95;
    K.mesh(new T.ConeGeometry(0.09, 0.1, 12), K.mat('#2f7d4b'), 0.72, 0.64, 0, c).rotation.z = -Math.PI / 2 - 0.3;
    K.mesh(K.tor(0.18, 0.03, 6, 16, Math.PI), green, -0.12, 0.46, 0, c).rotation.z = 0.6;
    return { g: g, update: function (n, t) {
      var s = since(n, t);
      piv.rotation.z = n.state === 'idle' ? 0 : -K.ease(s / 0.45) * 0.85;
    } };
  };

  B.fan = function () {
    var g = new T.Group();
    var dark = K.mat('#3c4f63', { r: 0.4, m: 0.3 });
    K.mesh(K.cyl(0.36, 0.4, 0.1, 20), dark, 0, 0.05, 0, g);
    K.mesh(K.cyl(0.05, 0.05, 0.75, 10), dark, 0, 0.45, 0, g);
    var head = K.group(g, 0, 0.92, 0);
    K.mesh(K.cyl(0.13, 0.15, 0.3, 14), dark, -0.12, 0, 0, head).rotation.z = Math.PI / 2;
    var cage = K.mat('#d9dde1', { m: 0.8, r: 0.3 });
    K.mesh(K.tor(0.42, 0.015, 5, 30), cage, 0.12, 0, 0, head).rotation.y = Math.PI / 2;
    K.mesh(K.tor(0.26, 0.012, 5, 24), cage, 0.17, 0, 0, head).rotation.y = Math.PI / 2;
    for (var i = 0; i < 8; i++) {
      var sp = K.mesh(new T.BoxGeometry(0.01, 0.84, 0.012), cage, 0.12, 0, 0, head, false); sp.rotation.x = i * Math.PI / 8;
    }
    var rot = K.group(head, 0.07, 0, 0);
    for (var b = 0; b < 3; b++) {
      var bl = K.mesh(K.sph(0.2, 10, 6), K.mat('#7fd0e8', { r: 0.3, t: 0.92 }), 0, 0.2, 0, K.group(rot), false);
      bl.parent.rotation.x = b * Math.PI * 2 / 3; bl.scale.set(0.12, 1, 0.55);
    }
    K.mesh(K.sph(0.07, 10, 8), dark, 0.08, 0, 0, head);
    var spin = 0, last = 0;
    return { g: g, update: function (n, t) {
      var s = since(n, t), w = n.state === 'idle' ? 0 : Math.min(1, s / 0.5) * 38;
      spin += w * Math.max(0, Math.min(0.05, t - last)); last = t;
      rot.rotation.x = spin;
      head.rotation.z = n.state === 'active' ? Math.sin(t * 50) * 0.02 : 0;
    } };
  };

  B.alarm = function () {
    var g = new T.Group(), body = K.group(g, 0, 0, 0);
    var red = K.mat('#d8433a', { r: 0.35, m: 0.3 }), gold = K.mat('#e5b54a', { m: 0.8, r: 0.25 });
    var clk = K.group(body, 0, 0.55, 0);
    K.mesh(K.cyl(0.34, 0.34, 0.2, 24), red, 0, 0, 0, clk).rotation.z = Math.PI / 2;
    var face = K.mesh(K.cyl(0.29, 0.29, 0.02, 24), K.mat('#fbf6ea', { r: 0.5 }), 0.105, 0, 0, clk); face.rotation.z = Math.PI / 2;
    for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; K.mesh(new T.BoxGeometry(0.01, 0.04, 0.012), K.mat('#333'), 0.118, Math.cos(a) * 0.24, Math.sin(a) * 0.24, clk, false); }
    var hh = K.mesh(new T.BoxGeometry(0.012, 0.16, 0.025), K.mat('#222'), 0.122, 0.07, 0, clk, false);
    var mh = K.mesh(new T.BoxGeometry(0.012, 0.23, 0.018), K.mat('#222'), 0.124, 0.1, 0.05, clk, false); mh.rotation.x = 0.8;
    hh.rotation.x = -0.5;
    [-0.2, 0.2].forEach(function (z) {
      var bell = K.mesh(new T.SphereGeometry(0.14, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 0.32, z, clk); bell.rotation.x = z * 1.6;
    });
    var ham = K.mesh(new T.BoxGeometry(0.03, 0.12, 0.03), gold, 0, 0.44, 0, clk);
    [-0.18, 0.18].forEach(function (z) { K.mesh(K.cyl(0.03, 0.045, 0.22, 8), gold, 0, -0.32, z, clk).rotation.x = z * 2; });
    return { g: g, update: function (n, t) {
      var s = since(n, t);
      if (n.state === 'active') { clk.rotation.x = Math.sin(t * 70) * 0.08; clk.position.y = 0.55 + Math.abs(Math.sin(t * 35)) * 0.04; ham.rotation.x = Math.sin(t * 90) * 0.8; }
      else if (n.state === 'done') { var k = K.easeIn((t - n.tEmit) / 0.4); clk.rotation.x = 0; body.rotation.z = k * 1.4; body.position.x = k * 0.1; clk.position.y = 0.55 - k * 0.25; }
      else { clk.rotation.x = 0; body.rotation.z = 0; clk.position.y = 0.55; }
    } };
  };

  B.mega = function () {
    var g = new T.Group(), legs = K.mat('#4a4a4a', { m: 0.5, r: 0.4 });
    [0, 2.1, 4.2].forEach(function (a) { var l = K.mesh(K.cyl(0.02, 0.02, 0.9, 6), legs, Math.cos(a) * 0.18, 0.42, Math.sin(a) * 0.18, g); l.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); });
    var head = K.group(g, 0, 0.92, 0);
    var cone = K.mesh(new T.CylinderGeometry(0.34, 0.1, 0.75, 20, 1, true), K.mat('#f2f0ea', { r: 0.4, side: true }), 0.2, 0, 0, head);
    cone.rotation.z = -Math.PI / 2;
    K.mesh(K.tor(0.34, 0.03, 6, 24), K.mat('#d8433a'), 0.575, 0, 0, head).rotation.y = Math.PI / 2;
    K.mesh(K.cyl(0.1, 0.1, 0.22, 12), K.mat('#d8433a'), -0.25, 0, 0, head).rotation.z = Math.PI / 2;
    K.mesh(K.rbox(0.1, 0.26, 0.08, 0.03, 1), K.mat('#333'), -0.2, -0.16, 0, head);
    return { g: g, update: function (n, t) {
      var s = since(n, t);
      head.position.x = n.state === 'active' ? -Math.abs(Math.sin(s * 30)) * 0.06 : 0;
      head.scale.setScalar(n.state === 'active' ? 1 + Math.abs(Math.sin(s * 30)) * 0.05 : 1);
      if (n.state === 'done') { var k = K.easeIn((t - n.tEmit) / 0.5); g.children.forEach(function () {}); head.rotation.z = -k * 0.9; head.position.y = 0.92 - k * 0.5; }
      else { head.rotation.z = 0; head.position.y = 0.92; }
    } };
  };

  B.umbrella = function () {
    var g = new T.Group();
    K.mesh(new T.CylinderGeometry(0.2, 0.16, 0.4, 14, 1, true), K.mat('#5b6c7c', { m: 0.5, r: 0.4, side: true }), -0.2, 0.2, 0, g);
    var piv = K.group(g, 0.55, 0, 0);
    var um = K.group(piv, -0.75, 0.1, 0);
    um.rotation.z = -0.12;
    K.mesh(K.cyl(0.02, 0.02, 1.4, 6), K.mat('#333'), 0, 0.7, 0, um);
    K.mesh(K.tor(0.08, 0.02, 6, 12, Math.PI), K.mat('#7a4a2a'), 0.08, 0.02, 0, um).rotation.z = Math.PI;
    var can = K.group(um, 0, 1.4, 0);
    var canopy = K.mesh(new T.ConeGeometry(0.9, 0.5, 8, 1, true), K.mat('#f3c545', { r: 0.6, side: true }), 0, 0, 0, can);
    var stripes = K.mesh(new T.ConeGeometry(0.905, 0.5, 8, 1, true, 0, Math.PI / 4), K.mat('#e2504a', { r: 0.6, side: true }), 0, 0, 0, can, false);
    var st2 = stripes.clone(); st2.rotation.y = Math.PI / 2; can.add(st2);
    var st3 = stripes.clone(); st3.rotation.y = Math.PI; can.add(st3);
    var st4 = stripes.clone(); st4.rotation.y = Math.PI * 1.5; can.add(st4);
    K.mesh(K.sph(0.04, 6, 4), K.mat('#333'), 0, 0.27, 0, can);
    return { g: g, update: function (n, t) {
      var s = since(n, t);
      var open = n.state === 'idle' ? 0 : K.easeOut(s / 0.3);
      can.scale.set(0.14 + open * 0.86, 1.6 - open * 0.6, 0.14 + open * 0.86);
      can.position.y = 1.4 - (1 - open) * 0.3;
      var fall = n.state === 'idle' ? 0 : K.easeIn((s - 0.3) / 0.5);
      piv.rotation.z = -fall * 1.45;
    } };
  };

  B.wballoon = function () {
    var g = new T.Group();
    K.mesh(K.cyl(0.18, 0.26, 0.3, 14), K.mat('#e8e2d4'), 0, 0.15, 0, g);
    var wb = K.mesh(K.sph(0.36, 20, 14), K.mat('#3d8fe0', { r: 0.15, t: 0.82 }), 0, 0.62, 0, g);
    wb.scale.set(1, 0.9, 1);
    var knot = K.mesh(K.sph(0.06, 8, 6), K.mat('#2f6fc6'), 0, 0.98, 0, g);
    var shreds = [];
    for (var i = 0; i < 6; i++) { var sh = K.mesh(new T.PlaneGeometry(0.16, 0.1), K.mat('#3d8fe0', { side: true }), 0, 0.62, 0, g, false); sh.visible = false; shreds.push(sh); }
    return { g: g, update: function (n, t) {
      var s = since(n, t);
      if (n.state === 'idle') { wb.visible = knot.visible = true; wb.scale.set(1 + Math.sin(t * 3) * 0.02, 0.9, 1); shreds.forEach(function (sh) { sh.visible = false; }); return; }
      if (n.state === 'active') { var w = 1 + Math.sin(s * 40) * 0.12; wb.scale.set(w, 0.9 / w, w); return; }
      wb.visible = knot.visible = false;
      var k = K.easeOut(Math.min(1, (t - n.tEmit) / 0.6));
      shreds.forEach(function (sh, i) {
        var a = i / 6 * Math.PI * 2; sh.visible = true;
        sh.position.set(Math.cos(a) * k * 0.7, 0.62 - k * 0.5 + Math.sin(k * 3) * 0.2, Math.sin(a) * k * 0.7);
        sh.rotation.set(a + k * 4, a, k * 2);
      });
    } };
  };

  B.pinwheel = function () {
    var g = new T.Group();
    K.mesh(K.cyl(0.24, 0.17, 0.34, 14), K.mat('#c46a3d', { r: 0.8 }), 0, 0.17, 0, g);
    K.mesh(K.cyl(0.22, 0.22, 0.03, 14), K.mat('#4a3020'), 0, 0.33, 0, g);
    K.mesh(K.cyl(0.02, 0.02, 1.2, 6), K.mat('#e9e1cf'), 0, 0.9, 0, g);
    var hub = K.group(g, 0.05, 1.45, 0);
    var cols = ['#e84a5f', '#2fa4e7', '#ffcc33', '#49c27a'];
    for (var i = 0; i < 4; i++) {
      var vg = K.group(hub); vg.rotation.x = i * Math.PI / 2;
      var tri = new T.BufferGeometry();
      tri.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 0.42, 0, 0.0, 0.42, 0.3, 0, 0, 0, 0.0, 0.42, 0.3, 0.06, 0.12, 0.2], 3));
      tri.computeVertexNormals();
      K.mesh(tri, K.mat(cols[i], { side: true, r: 0.5 }), 0, 0, 0, vg, false);
    }
    K.mesh(K.sph(0.04, 8, 6), K.mat('#ffffff'), 0.03, 0, 0, hub);
    var bell = K.mesh(new T.SphereGeometry(0.07, 10, 8), K.mat('#e5b54a', { m: 0.8, r: 0.3 }), 0, 1.2, 0.08, g);
    var spin = 0, last = 0;
    return { g: g, update: function (n, t, env) {
      var w = n.state === 'idle' ? 0.6 + Math.sin(env.rt) * 0.3 : 30;
      var dt = n.state === 'idle' ? 0.016 : Math.max(0, Math.min(0.05, t - last)); last = t;
      spin += w * dt; hub.rotation.x = spin;
      bell.position.y = 1.2 + (n.state !== 'idle' ? Math.sin(t * 60) * 0.02 : 0);
    } };
  };

  function make(kind) {
    var p = B[kind]();
    p.kind = kind;
    p.g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
    return p;
  }
  /* ガラクタの山用：最後の姿勢のまま複製し、飛んだ投射物は手元に寄せる */
  function fallenClone(p) {
    var c = p.g.clone(true);
    c.traverse(function (o) {
      if (o.userData && o.userData.proj) { o.position.set(0.1, 0.25, 0.2); o.rotation.set(0.3, 0, 0.6); }
      if (o.isLine) o.visible = false;
    });
    return c;
  }
  window.PARTS3D = { make: make, fallenClone: fallenClone, kinds: Object.keys(B) };
})();
