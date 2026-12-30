/* 公園：芝、刈り跡、砂利道、生け垣、木、池、花壇、街灯、柵、遠景、掲示板、ガラクタ置き場 */
(function () {
  'use strict';
  var T = THREE, K = window.K;

  function lawnTexture() {
    return K.canvasTex(1024, 640, function (g, w, h) {
      var cw = w / 16, ch = h / 10;
      for (var x = 0; x < 16; x++) for (var z = 0; z < 10; z++) {
        var light = (x + z) % 2 === 0;
        g.fillStyle = light ? '#7fb957' : '#6fab4b';
        g.fillRect(x * cw, z * ch, cw + 1, ch + 1);
      }
      // 刈り跡の筋
      for (var i = 0; i < 9000; i++) {
        var a = K.hash(i * 1.17), b = K.hash(i * 2.31), c = K.hash(i * 0.73);
        g.strokeStyle = c > 0.5 ? 'rgba(220,255,170,0.10)' : 'rgba(30,70,20,0.10)';
        g.lineWidth = 1;
        var px = a * w, py = b * h;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + (c - 0.5) * 3, py - 4 - c * 5); g.stroke();
      }
      // マスの縁をわずかに
      g.strokeStyle = 'rgba(40,80,25,0.18)'; g.lineWidth = 2;
      for (var x2 = 0; x2 <= 16; x2++) { g.beginPath(); g.moveTo(x2 * cw, 0); g.lineTo(x2 * cw, h); g.stroke(); }
      for (var z2 = 0; z2 <= 10; z2++) { g.beginPath(); g.moveTo(0, z2 * ch); g.lineTo(w, z2 * ch); g.stroke(); }
    });
  }
  function gravelTexture() {
    return K.canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#d8c7a2'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 2600; i++) {
        var a = K.hash(i * 3.7), b = K.hash(i * 5.3), c = K.hash(i * 9.1);
        g.fillStyle = c > 0.6 ? 'rgba(255,250,235,0.5)' : c > 0.3 ? 'rgba(150,125,90,0.35)' : 'rgba(110,95,70,0.3)';
        g.beginPath(); g.arc(a * w, b * h, 0.8 + c * 1.8, 0, 7); g.fill();
      }
    }, [10, 10]);
  }
  function outerGrassTexture() {
    return K.canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#76ad4f'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 3000; i++) {
        var a = K.hash(i * 4.1), b = K.hash(i * 6.9), c = K.hash(i * 2.2);
        g.fillStyle = c > 0.5 ? 'rgba(200,240,150,0.12)' : 'rgba(40,80,30,0.12)';
        g.fillRect(a * w, b * h, 2, 3);
      }
    }, [24, 24]);
  }
  function corkTexture() {
    return K.canvasTex(512, 256, function (g, w, h) {
      g.fillStyle = '#c49a64'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 5000; i++) {
        var a = K.hash(i * 1.9), b = K.hash(i * 4.4), c = K.hash(i * 8.8);
        g.fillStyle = c > 0.5 ? 'rgba(90,55,25,0.25)' : 'rgba(240,210,160,0.25)';
        g.beginPath(); g.arc(a * w, b * h, 0.6 + c * 1.6, 0, 7); g.fill();
      }
    });
  }

  function build(scene) {
    var root = K.group(scene);
    var api = { root: root, updaters: [] };

    // 空
    var skyGeo = new T.SphereGeometry(200, 32, 16);
    var skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color('#7fb6ef') }, mid: { value: new T.Color('#cfe5f7') }, bot: { value: new T.Color('#f4e6cc') } },
      vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vp; void main(){ float h = normalize(vp).y; vec3 c = h > 0.12 ? mix(mid, top, smoothstep(0.12, 0.6, h)) : mix(bot, mid, smoothstep(-0.05, 0.12, h)); gl_FragColor = vec4(c,1.0); }'
    });
    var sky = new T.Mesh(skyGeo, skyMat); sky.renderOrder = -10; root.add(sky);
    // 雲
    var cloudMat = K.mat('#ffffff', { r: 1, e: '#ffffff', ei: 0.35 });
    for (var ci = 0; ci < 9; ci++) {
      var cg = K.group(root, Math.cos(ci * 0.7 + 0.4) * 110, 42 + K.hash(ci) * 18, -60 - K.hash(ci + 9) * 60 + Math.sin(ci) * 30);
      for (var cj = 0; cj < 5; cj++) {
        var cs = K.mesh(K.sph(5 + K.hash(ci * 5 + cj) * 4, 12, 8), cloudMat, (cj - 2) * 5.5, K.hash(cj + ci) * 2, K.hash(cj * 3 + ci) * 3, cg, false);
        cs.scale.y = 0.55;
      }
    }

    // 地面
    var outer = K.mesh(new T.PlaneGeometry(260, 260), K.mat('#76ad4f', { r: 1, map: outerGrassTexture(), unique: true }), 0, -0.02, 0, root, false);
    outer.rotation.x = -Math.PI / 2; outer.receiveShadow = true;
    var gravel = K.mesh(K.rbox(35.6, 0.08, 23.6, 0.6, 2), K.mat('#d8c7a2', { r: 0.95, map: gravelTexture(), unique: true }), 0, 0.0, 0, root, false);
    gravel.receiveShadow = true;
    var lawnMat = K.mat('#ffffff', { r: 0.95, map: lawnTexture(), unique: true });
    var lawn = K.mesh(new T.PlaneGeometry(32, 20), lawnMat, 0, 0.05, 0, root, false);
    lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true;
    api.lawn = lawn;
    // 芝の縁石
    var curbMat = K.mat('#b9b2a4', { r: 0.9 });
    [[0, -10.1, 32.4, 0.25], [0, 10.1, 32.4, 0.25], [-16.1, 0, 0.25, 20.2], [16.1, 0, 0.25, 20.2]].forEach(function (c) {
      K.mesh(K.rbox(c[2], 0.16, c[3], 0.05, 1), curbMat, c[0], 0.08, c[1], root);
    });

    // 草むら（インスタンス）
    var blade = new T.ConeGeometry(0.028, 0.15, 3); blade.translate(0, 0.075, 0);
    var bladeMat = K.mat('#78b052', { r: 1 });
    var NB = 3200, grass = new T.InstancedMesh(blade, bladeMat, NB);
    var m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pv = new T.Vector3(), eul = new T.Euler();
    var col = new T.Color();
    for (var i = 0; i < NB; i++) {
      var gx, gz;
      if (i < 1800) { gx = (K.hash(i * 1.3) - 0.5) * 31.6; gz = (K.hash(i * 2.9) - 0.5) * 19.6; }
      else { var ang = K.hash(i * 3.3) * 6.283, rr = 19 + K.hash(i * 4.4) * 26; gx = Math.cos(ang) * rr; gz = Math.sin(ang) * rr * 0.8; }
      eul.set((K.hash(i * 5.1) - 0.5) * 0.5, K.hash(i * 6.1) * 6.28, (K.hash(i * 7.1) - 0.5) * 0.5);
      q.setFromEuler(eul); var s = 0.6 + K.hash(i * 8.2) * 0.9; sc.set(s, s, s);
      pv.set(gx, 0.04, gz); m4.compose(pv, q, sc); grass.setMatrixAt(i, m4);
      col.setHSL(0.25 + K.hash(i) * 0.05, 0.42, 0.42 + K.hash(i * 9.9) * 0.12); grass.setColorAt(i, col);
    }
    grass.receiveShadow = true; root.add(grass);

    // 木（幹と葉の塊）
    var trees = [];
    var R = window.TOBA;
    for (var z = 0; z < 10; z++) for (var x = 0; x < 16; x++) if (R.SCENERY[z][x] === 't') trees.push([K.cellX(x), K.cellZ(z), 1.0, x * 31 + z]);
    var outerTrees = [];
    for (var oi = 0; oi < 34; oi++) {
      var oa = oi / 34 * Math.PI * 2 + K.hash(oi) * 0.15;
      var orr = 27 + K.hash(oi * 2.2) * 9;
      outerTrees.push([Math.cos(oa) * orr * 1.15, Math.sin(oa) * orr * 0.78, 1.25 + K.hash(oi * 3.1) * 0.6, 200 + oi]);
    }
    var allTrees = trees.concat(outerTrees);
    var trunkGeo = K.cyl(0.18, 0.28, 2.4, 8); trunkGeo.translate(0, 1.2, 0);
    var trunks = new T.InstancedMesh(trunkGeo, K.mat('#7b5636', { r: 0.95 }), allTrees.length);
    var blob = new T.IcosahedronGeometry(1, 1);
    var leaves = new T.InstancedMesh(blob, K.mat('#ffffff', { r: 0.85, flat: true }), allTrees.length * 6);
    var li = 0;
    allTrees.forEach(function (tr, ti) {
      var s = tr[2];
      pv.set(tr[0], 0, tr[1]); q.identity(); sc.set(s, s, s); m4.compose(pv, q, sc); trunks.setMatrixAt(ti, m4);
      for (var b = 0; b < 6; b++) {
        var h = K.hash(tr[3] * 7 + b);
        var bx = (K.hash(tr[3] + b * 3) - 0.5) * 1.6 * s, bz = (K.hash(tr[3] + b * 5) - 0.5) * 1.6 * s;
        var by = (2.4 + b * 0.32 + h * 0.6) * s;
        var bs = (0.95 + h * 0.5) * s * (b === 5 ? 0.8 : 1);
        eul.set(h, h * 3, h * 2); q.setFromEuler(eul); sc.set(bs, bs * 0.9, bs);
        pv.set(tr[0] + bx, by, tr[1] + bz); m4.compose(pv, q, sc); leaves.setMatrixAt(li, m4);
        col.setHSL(0.25 + h * 0.06, 0.48 + h * 0.15, 0.28 + h * 0.12); leaves.setColorAt(li, col);
        li++;
      }
    });
    trunks.castShadow = trunks.receiveShadow = true; leaves.castShadow = leaves.receiveShadow = true;
    root.add(trunks); root.add(leaves);
    api.leaves = leaves;

    // 生け垣
    var hedgeCells = [];
    for (var z3 = 0; z3 < 10; z3++) for (var x3 = 0; x3 < 16; x3++) if (R.SCENERY[z3][x3] === '#') hedgeCells.push([x3, z3]);
    var hedgeGeo = K.rbox(1.86, 1.2, 1.86, 0.45, 3); hedgeGeo.translate(0, 0.6, 0);
    var hedges = new T.InstancedMesh(hedgeGeo, K.mat('#3e7b37', { r: 0.95 }), hedgeCells.length);
    var lump = new T.IcosahedronGeometry(0.42, 1);
    var lumps = new T.InstancedMesh(lump, K.mat('#ffffff', { r: 0.9, flat: true }), hedgeCells.length * 7);
    var lj = 0;
    hedgeCells.forEach(function (c, hi) {
      pv.set(K.cellX(c[0]), 0, K.cellZ(c[1])); q.identity(); sc.set(1, 1, 1); m4.compose(pv, q, sc); hedges.setMatrixAt(hi, m4);
      for (var b = 0; b < 7; b++) {
        var h = K.hash(c[0] * 13 + c[1] * 7 + b);
        eul.set(h * 2, h * 5, h); q.setFromEuler(eul);
        var s2 = 0.8 + h * 0.5; sc.set(s2, s2 * 0.8, s2);
        pv.set(K.cellX(c[0]) + (K.hash(b + c[0]) - 0.5) * 1.3, 1.05 + h * 0.18, K.cellZ(c[1]) + (K.hash(b * 2 + c[1]) - 0.5) * 1.3);
        m4.compose(pv, q, sc); lumps.setMatrixAt(lj, m4);
        col.setHSL(0.27 + h * 0.04, 0.5, 0.25 + h * 0.1); lumps.setColorAt(lj, col); lj++;
      }
    });
    hedges.castShadow = hedges.receiveShadow = lumps.castShadow = lumps.receiveShadow = true;
    root.add(hedges); root.add(lumps);

    // 花壇
    for (var z4 = 0; z4 < 10; z4++) for (var x4 = 0; x4 < 16; x4++) if (R.SCENERY[z4][x4] === 'f') {
      var fb = K.group(root, K.cellX(x4), 0, K.cellZ(z4));
      K.mesh(K.rbox(1.9, 0.32, 1.9, 0.06, 1), K.mat('#9a6a42', { r: 0.9 }), 0, 0.16, 0, fb);
      K.mesh(K.rbox(1.66, 0.3, 1.66, 0.05, 1), K.mat('#5a3d28', { r: 1 }), 0, 0.2, 0, fb);
      for (var fi = 0; fi < 14; fi++) {
        var h2 = K.hash(x4 * 50 + z4 * 9 + fi);
        var fx = (K.hash(fi * 3 + x4) - 0.5) * 1.4, fz = (K.hash(fi * 7 + z4) - 0.5) * 1.4;
        var stem = K.mesh(K.cyl(0.02, 0.02, 0.4, 5), K.mat('#3f8a35'), fx, 0.55, fz, fb, false);
        var colr = ['#f25f74', '#ffd34d', '#ffffff', '#b479f2', '#ff8c42'][Math.floor(h2 * 5)];
        K.mesh(K.sph(0.11, 8, 6), K.mat(colr, { r: 0.6 }), fx, 0.78, fz, fb, false);
        K.mesh(K.sph(0.045, 6, 4), K.mat('#ffe680'), fx, 0.84, fz, fb, false);
      }
    }

    // 池
    var pond = K.group(root, K.cellX(2.5), 0, K.cellZ(4));
    var rimGeo = K.rbox(4.0, 0.3, 6.0, 1.2, 3);
    K.mesh(rimGeo, K.mat('#a8a194', { r: 0.95 }), 0, 0.15, 0, pond);
    var waterMat = K.mat('#4fa9cf', { r: 0.15, m: 0.1, t: 0.88, unique: true });
    var water = K.mesh(K.rbox(3.5, 0.1, 5.5, 1.0, 3), waterMat, 0, 0.26, 0, pond, false);
    water.receiveShadow = true;
    for (var st = 0; st < 22; st++) {
      var a2 = st / 22 * Math.PI * 2;
      var stn = K.mesh(new T.DodecahedronGeometry(0.28 + K.hash(st) * 0.12, 0), K.mat('#9c968a', { r: 1, flat: true }),
        Math.cos(a2) * 1.95, 0.25, Math.sin(a2) * 2.95, pond);
      stn.scale.y = 0.6; stn.rotation.y = st;
    }
    for (var lp = 0; lp < 5; lp++) {
      var pad = K.mesh(K.cyl(0.32, 0.32, 0.02, 14), K.mat('#4c8f3a'), (K.hash(lp * 3) - 0.5) * 2.2, 0.33, (K.hash(lp * 5) - 0.5) * 4, pond, false);
      if (lp % 2 === 0) K.mesh(K.sph(0.09, 8, 6), K.mat('#f7a8c4'), pad.position.x, 0.4, pad.position.z, pond, false);
    }
    // カモ2羽
    var ducks = [];
    for (var di = 0; di < 2; di++) {
      var dk = K.group(pond, 0, 0.33, 0);
      K.mesh(K.sph(0.22, 12, 10), K.mat(di ? '#8b6b4a' : '#f4f0e6'), 0, 0.12, 0, dk).scale.set(1.3, 0.8, 0.9);
      K.mesh(K.sph(0.12, 10, 8), K.mat(di ? '#8b6b4a' : '#2f6b4a'), 0.22, 0.32, 0, dk);
      K.mesh(new T.ConeGeometry(0.05, 0.14, 6), K.mat('#f2a33a'), 0.36, 0.3, 0, dk).rotation.z = -Math.PI / 2;
      ducks.push(dk);
    }
    api.updaters.push(function (t) {
      ducks.forEach(function (dk, i) {
        var a = t * 0.25 + i * 3;
        dk.position.x = Math.cos(a) * 0.9; dk.position.z = Math.sin(a) * 1.9;
        dk.rotation.y = -a - Math.PI / 2 * (i ? -1 : 1) * 0 - Math.PI / 2;
        dk.position.y = 0.33 + Math.sin(t * 2 + i) * 0.015;
      });
      waterMat.opacity = 0.86 + Math.sin(t * 0.7) * 0.02;
    });

    // 街灯
    for (var z5 = 0; z5 < 10; z5++) for (var x5 = 0; x5 < 16; x5++) if (R.SCENERY[z5][x5] === 'L') lampPost(root, K.cellX(x5), K.cellZ(z5));
    [[-17.8, -11.8], [17.8, -11.8], [-17.8, 11.8], [17.8, 11.8], [0, -11.8], [0, 11.8]].forEach(function (p) { lampPost(root, p[0], p[1]); });

    // 白い柵（外周）
    var postGeo = K.rbox(0.14, 1.0, 0.08, 0.03, 1); postGeo.translate(0, 0.5, 0);
    var fencePts = [];
    var FX = 22.5, FZ = 15.5;
    for (var fx2 = -FX; fx2 <= FX; fx2 += 0.5) { fencePts.push([fx2, -FZ, 0]); if (Math.abs(fx2) > 3) fencePts.push([fx2, FZ, 0]); }
    for (var fz2 = -FZ + 0.5; fz2 < FZ; fz2 += 0.5) { fencePts.push([-FX, fz2, 1]); fencePts.push([FX, fz2, 1]); }
    var fence = new T.InstancedMesh(postGeo, K.mat('#f5f1e8', { r: 0.6 }), fencePts.length);
    fencePts.forEach(function (p, i) {
      pv.set(p[0], 0, p[1]); q.setFromEuler(eul.set(0, p[2] ? Math.PI / 2 : 0, 0)); sc.set(1, 1, 1); m4.compose(pv, q, sc); fence.setMatrixAt(i, m4);
    });
    fence.castShadow = true; root.add(fence);
    var railMat = K.mat('#f5f1e8', { r: 0.6 });
    [0.35, 0.75].forEach(function (y) {
      K.mesh(new T.BoxGeometry(FX * 2, 0.07, 0.05), railMat, 0, y, -FZ, root);
      K.mesh(new T.BoxGeometry(FX - 3, 0.07, 0.05), railMat, -(FX + 3) / 2, y, FZ, root);
      K.mesh(new T.BoxGeometry(FX - 3, 0.07, 0.05), railMat, (FX + 3) / 2, y, FZ, root);
      K.mesh(new T.BoxGeometry(0.05, 0.07, FZ * 2), railMat, -FX, y, 0, root);
      K.mesh(new T.BoxGeometry(0.05, 0.07, FZ * 2), railMat, FX, y, 0, root);
    });

    // 遠景：丘と街並み
    var hillMat = K.mat('#6e9d56', { r: 1 });
    [[-70, -90, 40], [10, -110, 55], [80, -85, 38], [-110, -20, 30], [115, 0, 34]].forEach(function (h) {
      var hm = K.mesh(K.sph(h[2], 24, 12), hillMat, h[0], -h[2] * 0.72, h[1], root, false);
      hm.scale.y = 0.55;
    });
    var bcolors = ['#e9dccb', '#d7c3b0', '#c9d3db', '#efe4d2', '#d6b8a3'];
    var winTex = K.canvasTex(64, 128, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(70,95,120,0.55)';
      for (var yy = 8; yy < h - 6; yy += 16) for (var xx = 6; xx < w - 6; xx += 14) g.fillRect(xx, yy, 8, 9);
    });
    for (var bi = 0; bi < 16; bi++) {
      var bx2 = -78 + bi * 10.5 + K.hash(bi) * 3, bh = 8 + K.hash(bi * 3) * 16;
      var bm = K.mesh(new T.BoxGeometry(8, bh, 7), K.mat(bcolors[bi % 5], { r: 0.9, map: winTex, unique: true }), bx2, bh / 2 - 0.5, -62 - K.hash(bi * 7) * 8, root, false);
      bm.material.map.repeat.set(1, Math.max(1, Math.round(bh / 8)));
    }

    // 掲示板（成功したとばっちりの写真を貼る）
    var board = K.group(root, -6, 0, -13.6);
    var bw = 8.4, bh2 = 3.3;
    K.mesh(K.rbox(0.22, 5.0, 0.22, 0.05, 1), K.mat('#7a5233'), -bw / 2 - 0.1, 2.5, 0, board);
    K.mesh(K.rbox(0.22, 5.0, 0.22, 0.05, 1), K.mat('#7a5233'), bw / 2 + 0.1, 2.5, 0, board);
    K.mesh(K.rbox(bw + 0.5, bh2 + 0.4, 0.22, 0.06, 1), K.mat('#8c5e3a'), 0, 3.0, 0, board);
    K.mesh(new T.PlaneGeometry(bw, bh2), K.mat('#c49a64', { r: 1, map: corkTexture(), unique: true }), 0, 3.0, 0.12, board, false);
    var roof = K.mesh(K.rbox(bw + 1.0, 0.18, 0.9, 0.05, 1), K.mat('#a0442f'), 0, 4.85, 0.1, board);
    roof.rotation.x = 0.18;
    api.board = board;
    api.boardSlot = function (i) {
      var cols = 9, row = Math.floor(i / cols) % 3, c = i % cols;
      return new T.Vector3(-bw / 2 + 0.55 + c * 0.9 + (row % 2) * 0.18, 3.0 + bh2 / 2 - 0.62 - row * 1.03, 0.16 + 0.002 * i);
    };

    // ガラクタ置き場（倒れた仕掛けが溜まる）
    var heap = K.group(root, -20.2, 0, 12.0);
    K.mesh(K.rbox(4.2, 0.18, 3.4, 0.05, 1), K.mat('#a8814f', { r: 0.9 }), 0, 0.09, 0, heap);
    for (var pl = 0; pl < 5; pl++) K.mesh(new T.BoxGeometry(4.2, 0.06, 0.4), K.mat('#c29a63'), 0, 0.21, -1.4 + pl * 0.7, heap);
    api.heap = heap;

    // 区画の外を暗くする板と縄の柵
    api.regionGroup = K.group(root);
    api.setRegion = function (stage) {
      var g = api.regionGroup;
      while (g.children.length) g.remove(g.children[0]);
      var r = stage.region;
      if (r.x0 > 0) {
        var w = r.x0 * K.S;
        var shade = K.mesh(new T.PlaneGeometry(w, 20), K.mat('#20301a', { t: 0.42, r: 1, dw: false }), -16 + w / 2, 0.07, 0, g, false);
        shade.rotation.x = -Math.PI / 2; shade.renderOrder = 2;
        var fxw = -16 + w;
        var ropeMat = K.mat('#e9d9b0', { r: 0.8 });
        for (var pz = -10; pz <= 10; pz += 2.5) {
          K.mesh(K.cyl(0.06, 0.07, 1.0, 8), K.mat('#c94a3a'), fxw, 0.5, pz, g);
          K.mesh(K.sph(0.09, 8, 6), K.mat('#f3efe6'), fxw, 1.02, pz, g);
          if (pz < 10) {
            var curve = new T.QuadraticBezierCurve3(new T.Vector3(fxw, 0.92, pz), new T.Vector3(fxw, 0.62, pz + 1.25), new T.Vector3(fxw, 0.92, pz + 2.5));
            K.mesh(new T.TubeGeometry(curve, 8, 0.025, 5, false), ropeMat, 0, 0, 0, g, false);
          }
        }
      }
    };

    // 置ける場所の格子（編集中だけ）
    var gl = [];
    for (var gx2 = 0; gx2 <= 16; gx2++) gl.push(-16 + gx2 * 2, 0.075, -10, -16 + gx2 * 2, 0.075, 10);
    for (var gz2 = 0; gz2 <= 10; gz2++) gl.push(-16, 0.075, -10 + gz2 * 2, 16, 0.075, -10 + gz2 * 2);
    var glg = new T.BufferGeometry(); glg.setAttribute('position', new T.Float32BufferAttribute(gl, 3));
    api.gridLines = new T.LineSegments(glg, new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false }));
    root.add(api.gridLines);

    api.update = function (t) { api.updaters.forEach(function (f) { f(t); }); };
    return api;
  }

  function lampPost(root, x, z) {
    var g = K.group(root, x, 0, z);
    var iron = K.mat('#2f3a40', { r: 0.5, m: 0.6 });
    K.mesh(K.cyl(0.22, 0.28, 0.3, 10), iron, 0, 0.15, 0, g);
    K.mesh(K.cyl(0.07, 0.09, 3.4, 10), iron, 0, 1.9, 0, g);
    K.mesh(K.cyl(0.24, 0.12, 0.12, 8), iron, 0, 3.62, 0, g);
    K.mesh(K.cyl(0.2, 0.16, 0.5, 8), K.mat('#fff2c4', { e: '#ffe08a', ei: 0.5, r: 0.3 }), 0, 3.9, 0, g);
    K.mesh(new T.ConeGeometry(0.3, 0.3, 8), iron, 0, 4.3, 0, g);
    return g;
  }

  window.PARK = { build: build };
})();
