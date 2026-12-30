/* とばっちり ピタゴラ — 本体：描画、操作、連鎖の再生、記録と山 */
(function () {
  'use strict';
  var T = THREE, K = window.K, R = window.TOBA, I = window.ICONS;
  var S = K.S;
  var qs = new URLSearchParams(location.search);

  // ---------- 描画の土台 ----------
  var canvas = document.getElementById('play');
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  var PR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(PR);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  var scene = new T.Scene();
  scene.fog = new T.Fog('#dfe9ee', 75, 200);
  var camera = new T.PerspectiveCamera(42, 1, 0.3, 500);
  var hemi = new T.HemisphereLight('#d6ecff', '#6f8f4f', 0.85); scene.add(hemi);
  var sun = new T.DirectionalLight('#fff0d2', 2.5);
  sun.position.set(-16, 30, 18); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 20; sc.bottom = -20; sc.near = 5; sc.far = 80;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);
  var fill = new T.DirectionalLight('#cfe0ff', 0.45); fill.position.set(20, 12, -14); scene.add(fill);

  var park = window.PARK.build(scene);

  // ---------- 状態 ----------
  var G = {
    stage: 0, mode: 'edit', placements: [], tray: {}, sim: null, outcome: null, viewT: 0,
    records: [], heap: 0, litter: 0, runs: 0, pid: 0, history: []
  };
  var rt = 0;

  // ---------- 住人の模型（全段階ぶんを作り、段階に応じて出す） ----------
  var actorVis = {};
  function akey(f) { return f.k + '@' + f.x + ',' + f.z; }
  R.STAGES.forEach(function (st, si) {
    st.actors.forEach(function (f) {
      var key = akey(f);
      if (actorVis[key]) { actorVis[key].stages.push(si); return; }
      var a = window.PEOPLE.make(f.k, f);
      a.g.position.set(K.cellX(f.x), 0, K.cellZ(f.z));
      if (f.k === 'start') a.g.rotation.y = K.partYaw(f.o);
      else if (f.k !== 'trash' && f.k !== 'fountain') a.g.rotation.y = K.personYaw(f.o || 0);
      scene.add(a.g);
      var v = { a: a, f: f, key: key, stages: [si], idle: { state: 'idle', tFire: -1, tEmit: -1, idx: -1 }, enter: 0 };
      actorVis[key] = v;
      // 受け付ける刺激の吹き出し
      var acc = f.k === 'uncle' ? null : f.k === 'trash' ? ['hit'] : R.ACTORS[f.k] ? R.ACTORS[f.k].accept : null;
      if (acc) {
        var bc = I.badge(acc.map(function (x) { return x; }));
        var tex = new T.CanvasTexture(bc); tex.colorSpace = T.SRGBColorSpace;
        var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
        var hgt = { pigeons: 1.2, seller: 4.0, fountain: 2.6, trash: 1.7, dog: 2.4, vendor: 3.0 }[f.k] || 2.35;
        sp.scale.set(bc.width / bc.height * 0.62, 0.62, 1);
        sp.position.set(K.cellX(f.x), hgt, K.cellZ(f.z));
        sp.renderOrder = 20;
        scene.add(sp); v.badge = sp;
      }
      if (f.k === 'uncle') {
        var nc = document.createElement('canvas'); nc.width = nc.height = 96;
        var ng = nc.getContext('2d');
        ng.fillStyle = 'rgba(255,255,255,0.95)'; ng.beginPath(); ng.arc(48, 48, 44, 0, 7); ng.fill();
        I.stim(ng, 'hit', 48, 48, 60);
        ng.strokeStyle = '#d8433a'; ng.lineWidth = 9; ng.beginPath(); ng.arc(48, 48, 38, 0, 7); ng.stroke();
        ng.beginPath(); ng.moveTo(22, 22); ng.lineTo(74, 74); ng.stroke();
        var nt = new T.CanvasTexture(nc); nt.colorSpace = T.SRGBColorSpace;
        var ns = new T.Sprite(new T.SpriteMaterial({ map: nt, depthTest: false, transparent: true }));
        ns.scale.set(0.75, 0.75, 1); ns.position.set(K.cellX(f.x) + 0.9, 2.4, K.cellZ(f.z)); ns.renderOrder = 20;
        scene.add(ns); v.badge = ns;
      }
    });
  });
  var uncleVis = actorVis['uncle@12,2'];
  var trashVis = actorVis['trash@12,4'];

  // ---------- 置いた部品 ----------
  function arrowMesh() {
    var sh = new T.Shape();
    sh.moveTo(0.0, -0.09); sh.lineTo(0.32, -0.09); sh.lineTo(0.32, -0.2); sh.lineTo(0.56, 0); sh.lineTo(0.32, 0.2); sh.lineTo(0.32, 0.09); sh.lineTo(0, 0.09); sh.closePath();
    var m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(0.5, 0.09, 0); m.renderOrder = 3;
    return m;
  }
  function makePartVis(kind) {
    var p = window.PARTS3D.make(kind);
    p.arrow = arrowMesh(); p.g.add(p.arrow);
    p.idle = { state: 'idle', tFire: -1, tEmit: -1, idx: -1 };
    return p;
  }
  function setPose(pl) {
    pl.vis.g.position.set(K.cellX(pl.x), 0, K.cellZ(pl.z));
    pl.vis.g.rotation.y = K.partYaw(pl.o);
  }
  function placementAt(x, z) {
    for (var i = 0; i < G.placements.length; i++) if (G.placements[i].x === x && G.placements[i].z === z) return G.placements[i];
    return null;
  }
  function addPlacement(kind, x, z, o) {
    var pl = { id: 'p' + (++G.pid), kind: kind, x: x, z: z, o: o, vis: makePartVis(kind) };
    setPose(pl); scene.add(pl.vis.g);
    G.placements.push(pl); G.tray[kind]--;
    G.history.push({ act: 'place', kind: kind, x: x, z: z, o: o, t: rt });
    refreshTray();
    return pl;
  }
  function removePlacement(pl) {
    scene.remove(pl.vis.g);
    G.placements.splice(G.placements.indexOf(pl), 1);
    G.tray[pl.kind]++;
    refreshTray();
  }

  // ---------- 盤上の到達予告（文字なしで届く先を示す） ----------
  var hlPool = [], hlGroup = K.group(scene);
  var hlGeo = new T.PlaneGeometry(1.84, 1.84);
  function hl(i) {
    if (!hlPool[i]) {
      var m = new T.Mesh(hlGeo, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.4, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.renderOrder = 4; hlGroup.add(m); hlPool[i] = m;
    }
    return hlPool[i];
  }
  var arcLine = new T.Line(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(3 * 24), 3)),
    new T.LineDashedMaterial({ color: '#ffffff', dashSize: 0.3, gapSize: 0.2, transparent: true, opacity: 0.9 }));
  arcLine.renderOrder = 5; scene.add(arcLine); arcLine.visible = false;
  var COL = { ok: '#5fe08a', no: '#f2f2f2', bad: '#ff4b3a', path: '#fff3b0', place: '#9df5b4', invalid: '#ff6b5a' };

  function staticNodeAt(st, ignoreId, x, z) {
    for (var i = 0; i < st.fixed.length; i++) { var f = st.fixed[i]; if (f.x === x && f.z === z) return { fixed: f }; }
    for (var j = 0; j < G.placements.length; j++) { var p = G.placements[j]; if (p.id !== ignoreId && p.x === x && p.z === z) return { part: p }; }
    return null;
  }
  function acceptsNode(n, eff) {
    if (!n) return false;
    if (n.part) return R.accepts(R.PARTS[n.part.kind], eff);
    var f = n.fixed;
    if (f.k === 'trash') return eff.t === 'hit';
    if (R.ACTORS[f.k]) return R.accepts(R.ACTORS[f.k], eff);
    return false;
  }
  function reach(kind, x, z, o, ignoreId) {
    var st = R.STAGES[G.stage], out = [], def = R.PARTS[kind];
    function cell(cx, cz, role, eff) {
      var n = staticNodeAt(st, ignoreId, cx, cz);
      var uncle = n && n.fixed && n.fixed.k === 'uncle' && eff.t !== 'noise';
      out.push({ x: cx, z: cz, role: role, uncle: uncle, ok: !uncle && acceptsNode(n, eff), node: n });
      return n;
    }
    def.out.forEach(function (spec) {
      var d = R.DIRS[o];
      function scan(t, r, oo) {
        var dd = R.DIRS[oo];
        var effT = t === 'bump' || t === 'roll' ? 'hit' : t;
        for (var k = 1; k <= r; k++) {
          var cx = x + dd[0] * k, cz = z + dd[1] * k;
          if (!R.inGrid(cx, cz) || !R.inRegion(st, cx, cz)) break;
          var n = staticNodeAt(st, ignoreId, cx, cz);
          if (n) { cell(cx, cz, 'hit', { t: effT, via: t === 'roll' ? 'roll' : t }); break; }
          out.push({ x: cx, z: cz, role: 'path' });
        }
      }
      if (spec.t === 'bump' || spec.t === 'roll' || spec.t === 'splash' || spec.t === 'gust') scan(spec.t, spec.r, o);
      else if (spec.t === 'splashCross') for (var oo = 0; oo < 4; oo++) scan('splash', 1, oo);
      else if (spec.t === 'jump') {
        var lx = x + d[0] * spec.r, lz = z + d[1] * spec.r;
        if (R.inGrid(lx, lz) && R.inRegion(st, lx, lz)) { var n = cell(lx, lz, 'land', { t: 'hit', via: 'land' }); if (!n) out[out.length - 1].role = 'landEmpty'; }
        out.jump = [x, z, lx, lz, spec.r];
      } else if (spec.t === 'noise') {
        for (var dx = -1; dx <= 1; dx++) for (var dz = -1; dz <= 1; dz++) {
          if (!dx && !dz) continue;
          var cx = x + dx, cz = z + dz;
          if (!R.inGrid(cx, cz) || !R.inRegion(st, cx, cz)) continue;
          if (staticNodeAt(st, ignoreId, cx, cz)) cell(cx, cz, 'hit', { t: 'noise' }); else out.push({ x: cx, z: cz, role: 'noise' });
        }
      } else if (spec.t === 'noiseLine') {
        for (var k2 = 1; k2 <= spec.r; k2++) {
          var cx2 = x + d[0] * k2, cz2 = z + d[1] * k2;
          if (!R.inGrid(cx2, cz2) || !R.inRegion(st, cx2, cz2)) break;
          if (staticNodeAt(st, ignoreId, cx2, cz2)) cell(cx2, cz2, 'hit', { t: 'noise' }); else out.push({ x: cx2, z: cz2, role: 'noise' });
        }
      }
    });
    return out;
  }
  function showPreview(kind, x, z, o, ignoreId, valid) {
    hidePreview();
    var i = 0;
    var c0 = hl(i++); c0.visible = true; c0.position.set(K.cellX(x), 0.1, K.cellZ(z));
    c0.material.color.set(valid ? COL.place : COL.invalid); c0.material.opacity = 0.5;
    if (!valid) return;
    reach(kind, x, z, o, ignoreId).forEach(function (c) {
      var m = hl(i++); m.visible = true; m.position.set(K.cellX(c.x), 0.11, K.cellZ(c.z));
      var col = c.role === 'path' || c.role === 'noise' || c.role === 'landEmpty' ? COL.path : c.uncle ? COL.bad : c.ok ? COL.ok : COL.no;
      m.material.color.set(col);
      m.material.opacity = c.role === 'path' || c.role === 'noise' ? 0.28 : 0.62;
      m.scale.setScalar(c.role === 'path' ? 0.6 : 1);
      m.userData.pulse = c.uncle || c.ok;
    });
    var r = reach(kind, x, z, o, ignoreId);
    if (r.jump) {
      var pa = arcLine.geometry.attributes.position, j = r.jump;
      for (var k = 0; k < 24; k++) {
        var u = k / 23;
        pa.setXYZ(k, K.lerp(K.cellX(j[0]), K.cellX(j[2]), u), 0.3 + Math.sin(u * Math.PI) * (1.2 + j[4] * 0.4), K.lerp(K.cellZ(j[1]), K.cellZ(j[3]), u));
      }
      pa.needsUpdate = true; arcLine.computeLineDistances(); arcLine.visible = true;
    }
  }
  function hidePreview() { hlPool.forEach(function (m) { m.visible = false; m.scale.setScalar(1); }); arcLine.visible = false; }

  // ---------- 効果（水・風・音・砂ぼこり・星・紙吹雪） ----------
  var FX = [];
  var dropGeo = K.sph(0.07, 6, 5), dropMat = K.mat('#7cc8f0', { r: 0.1, t: 0.85 });
  var puffMat = K.mat('#efe6d4', { r: 1, t: 0.8, unique: true });
  var ringMat = K.mat('#ffd54a', { e: '#ffcc33', ei: 0.7, t: 0.9, unique: true, side: true });
  var windMat = K.mat('#ffffff', { e: '#dff4ff', ei: 0.4, t: 0.5, unique: true });
  function cellV(x, z, y) { return new T.Vector3(K.cellX(x), y || 0, K.cellZ(z)); }
  function addFX(o) { FX.push(o); return o; }
  function fxFlight(f) {
    var a = cellV(f.fx, f.fz, 0.8), b = cellV(f.tx, f.tz, 0.35);
    var d = R.DIRS[f.dir];
    if (f.kind === 'splash') {
      var g = K.group(scene), drops = [];
      for (var i = 0; i < 16; i++) drops.push(K.mesh(dropGeo, dropMat, 0, 0, 0, g, false));
      var start = a.clone().add(new T.Vector3(d[0] * 0.6, 0, d[1] * 0.6));
      var puddle = K.mesh(new T.CircleGeometry(0.8, 20), K.mat('#6ab9e0', { t: 0.55, r: 0.1, unique: true }), b.x - d[0] * 0.3, 0.09, b.z - d[1] * 0.3, scene, false);
      puddle.rotation.x = -Math.PI / 2; puddle.scale.setScalar(0.01);
      addFX({ f: f, upd: function (t) {
        var p = K.clamp((t - f.t0) / (f.t1 - f.t0), 0, 1);
        drops.forEach(function (m, i) {
          var u = K.clamp(p * 1.25 - (i % 5) * 0.06, 0, 1), sp = (K.hash(i) - 0.5) * 0.9;
          m.position.set(K.lerp(start.x, b.x, u) + d[1] * sp, K.lerp(start.y, 0.15, u) + Math.sin(u * Math.PI) * 0.7, K.lerp(start.z, b.z, u) + d[0] * sp);
          m.visible = u > 0 && u < 1;
        });
        var age = t - f.t1;
        puddle.scale.setScalar(K.clamp((t - f.t0) / (f.t1 - f.t0 + 0.2), 0.01, 1));
        puddle.material.opacity = 0.55 * K.clamp(1 - age / 8, 0, 1);
        return age < 8;
      }, dispose: function () { scene.remove(g); scene.remove(puddle); } });
    } else if (f.kind === 'gust') {
      var gg = K.group(scene), streaks = [];
      for (var j = 0; j < 7; j++) { var s = K.mesh(K.cap(0.03, 0.9, 6, 4), windMat, 0, 0, 0, gg, false); s.rotation.z = Math.PI / 2; s.rotation.y = -f.dir * Math.PI / 2; streaks.push(s); }
      addFX({ f: f, upd: function (t) {
        var p = (t - f.t0) / (f.t1 - f.t0);
        streaks.forEach(function (s, i) {
          var u = K.clamp(p * 1.3 - K.hash(i) * 0.3, 0, 1), off = (K.hash(i * 3) - 0.5) * 1.2, h = 0.5 + K.hash(i * 5) * 1.0;
          s.position.set(K.lerp(a.x, b.x, u) + d[1] * off, h + Math.sin(u * 8 + i) * 0.1, K.lerp(a.z, b.z, u) + d[0] * off);
          s.visible = u > 0 && u < 1; s.scale.y = 0.5 + Math.sin(u * Math.PI);
        });
        return p < 1.4;
      }, dispose: function () { scene.remove(gg); } });
    } else if (f.kind === 'noise' || f.kind === 'noiseLine') {
      var ng = K.group(scene), rings = [];
      for (var r2 = 0; r2 < 3; r2++) { var rm = K.mesh(K.tor(1, 0.04, 6, 36), ringMat, 0, 0, 0, ng, false); rings.push(rm); }
      var notes = [];
      for (var q = 0; q < 4; q++) {
        var nn = K.group(ng);
        K.mesh(K.sph(0.11, 8, 6), ringMat, 0, 0, 0, nn, false).scale.set(1.2, 0.85, 0.6);
        K.mesh(K.cyl(0.02, 0.02, 0.35, 5), ringMat, 0.11, 0.17, 0, nn, false);
        notes.push(nn);
      }
      var line = f.kind === 'noiseLine';
      addFX({ f: f, upd: function (t) {
        var p = (t - f.t0) / 0.9;
        rings.forEach(function (rm, i) {
          var u = K.clamp(p - i * 0.18, 0, 1);
          if (line) { rm.position.set(K.lerp(a.x, b.x, u), 0.9, K.lerp(a.z, b.z, u)); rm.rotation.set(0, Math.PI / 2 - f.dir * Math.PI / 2, 0); rm.scale.setScalar(0.3 + u * 0.7); }
          else { rm.position.set(a.x, 0.6 + u * 0.3, a.z); rm.rotation.set(Math.PI / 2, 0, 0); rm.scale.setScalar(0.4 + u * 2.4); }
          rm.visible = u > 0 && u < 1;
        });
        notes.forEach(function (nn, i) {
          var u = K.clamp(p * 0.8 - i * 0.1, 0, 1), ang = i * 1.6;
          nn.position.set(a.x + Math.cos(ang) * (0.4 + u * 1.2), 1.0 + u * 1.6, a.z + Math.sin(ang) * (0.4 + u * 1.2));
          nn.rotation.y = rt * 2; nn.visible = u > 0 && u < 1;
        });
        ringMat.opacity = 0.9;
        return p < 1.3;
      }, dispose: function () { scene.remove(ng); } });
    }
  }
  function fxPuff(pos, n, col) {
    var g = K.group(scene), ps = [];
    for (var i = 0; i < (n || 7); i++) ps.push(K.mesh(K.sph(0.16, 8, 6), puffMat, 0, 0, 0, g, false));
    var t0 = rt;
    addFX({ real: true, upd: function () {
      var u = (rt - t0) / 0.7;
      ps.forEach(function (m, i) { var a = i / ps.length * 6.28; m.position.set(pos.x + Math.cos(a) * u * 0.8, pos.y + u * 0.5 + K.hash(i) * 0.2, pos.z + Math.sin(a) * u * 0.8); m.scale.setScalar(0.5 + u); });
      puffMat.opacity = 0.8 * (1 - u);
      return u < 1;
    }, dispose: function () { scene.remove(g); } });
  }
  var starMat = K.mat('#ffe066', { e: '#ffcc33', ei: 1, unique: true });
  var starGeo = (function () { var sh = new T.Shape(); for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2, r = i % 2 ? 0.08 : 0.2; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(r, 0); } return new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); })();
  function fxStars(pos, n, spread) {
    var g = K.group(scene), ss = [];
    for (var i = 0; i < n; i++) ss.push(K.mesh(starGeo, starMat, 0, 0, 0, g, false));
    var t0 = rt;
    addFX({ real: true, upd: function () {
      var u = (rt - t0) / 0.9;
      ss.forEach(function (m, i) {
        var a = i / n * 6.28 + K.hash(i);
        m.position.set(pos.x + Math.cos(a) * u * (spread || 1), pos.y + Math.sin(u * Math.PI) * 0.6 + u * 0.3, pos.z + Math.sin(a) * u * (spread || 1));
        m.rotation.set(u * 6, u * 4 + i, 0); m.scale.setScalar(1 - u * 0.6);
      });
      return u < 1;
    }, dispose: function () { scene.remove(g); } });
  }
  var confGeo = new T.PlaneGeometry(0.16, 0.1);
  function fxConfetti(pos) {
    var g = K.group(scene), cs = [];
    var cols = ['#e5394a', '#f6c636', '#2f9be0', '#49c27a', '#b479f2', '#ff8c42'];
    for (var i = 0; i < 70; i++) cs.push(K.mesh(confGeo, K.mat(cols[i % 6], { side: true }), 0, 0, 0, g, false));
    var t0 = rt;
    addFX({ real: true, upd: function () {
      var u = rt - t0;
      cs.forEach(function (m, i) {
        var a = K.hash(i) * 6.28, sp = 1 + K.hash(i * 3) * 3;
        var up = Math.min(u, 0.6) / 0.6;
        m.position.set(pos.x + Math.cos(a) * sp * Math.min(u, 1.2), pos.y + up * (2 + K.hash(i * 5) * 2) - Math.max(0, u - 0.6) * 1.4, pos.z + Math.sin(a) * sp * Math.min(u, 1.2));
        if (m.position.y < 0.1) m.position.y = 0.1;
        m.rotation.set(u * 5 + i, u * 3, i);
      });
      return u < 5;
    }, dispose: function () { scene.remove(g); } });
  }
  function updateFX() {
    for (var i = FX.length - 1; i >= 0; i--) {
      var o = FX[i];
      var alive = o.upd(o.real ? rt : G.viewT);
      if (!alive) { o.dispose(); FX.splice(i, 1); }
    }
  }
  function clearFX() { FX.forEach(function (o) { o.dispose(); }); FX = []; }

  // ---------- カメラ ----------
  var cam = { tx: 0, ty: 0, tz: 0, yaw: 0, pitch: 0.95, dist: 30 };
  var camGoal = null, follow = null, followHold = 0;
  function stageView(si) {
    var r = R.STAGES[si].region;
    var cx = (K.cellX(r.x0) + K.cellX(r.x1)) / 2;
    return { tx: cx, ty: 0, tz: 0.4, yaw: 0, pitch: 0.98, dist: [24, 31, 37][si] };
  }
  function applyCam() {
    var cp = Math.cos(cam.pitch);
    camera.position.set(cam.tx + Math.sin(cam.yaw) * cp * cam.dist, cam.ty + Math.sin(cam.pitch) * cam.dist, cam.tz + Math.cos(cam.yaw) * cp * cam.dist);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
  }
  function camToward(goal, k) {
    ['tx', 'ty', 'tz', 'pitch', 'dist'].forEach(function (p) { if (goal[p] != null) cam[p] += (goal[p] - cam[p]) * k; });
    if (goal.yaw != null) { var dy = goal.yaw - cam.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; cam.yaw += dy * k; }
  }
  function defaultO() {
    var fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), best = 0, bd = -9;
    R.DIRS.forEach(function (d, i) { var v = d[0] * fx + d[1] * fz; if (v > bd) { bd = v; best = i; } });
    return best;
  }

  // ---------- 画面の部品（文字なし） ----------
  var hud = document.getElementById('hud');
  function el(tag, cls, parent, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; (parent || hud).appendChild(e); return e; }
  var topLeft = el('div', 'topleft');
  var stageDots = el('div', 'stagedots', topLeft);
  var meter = el('div', 'meter', topLeft);
  var btns = el('div', 'buttons');
  var bPlay = el('button', 'btn big', btns, I.svg.play);
  var bReset = el('button', 'btn', btns, I.svg.reset);
  var bHome = el('button', 'btn small', btns, I.svg.home);
  var bSound = el('button', 'btn small', btns, I.svg.sound);
  bPlay.setAttribute('aria-label', 'start'); bReset.setAttribute('aria-label', 'reset'); bHome.setAttribute('aria-label', 'view'); bSound.setAttribute('aria-label', 'sound');
  var trayEl = el('div', 'tray');
  var recEl = el('div', 'records');
  var recHead = el('div', 'rechead', recEl, I.svg.photo);
  var recList = el('div', 'reclist', recEl);
  var heapEl = el('div', 'heapmeter');
  el('div', 'heapicon', heapEl, I.svg.heap);
  var heapBar = el('div', 'heapbar', heapEl);
  var heapFill = el('div', 'heapfill', heapBar);
  var result = el('div', 'result');
  var resultIcon = el('div', 'ricon', result);
  var resultBtns = el('div', 'rbtns', result);
  var bNext = el('button', 'btn big', resultBtns, I.svg.next);
  var bRetry = el('button', 'btn big', resultBtns, I.svg.reset);
  var bRestart = el('button', 'btn big', resultBtns, I.svg.restart);
  bNext.setAttribute('aria-label', 'next'); bRetry.setAttribute('aria-label', 'retry'); bRestart.setAttribute('aria-label', 'restart');
  var hand = el('div', 'hand', hud, '<svg viewBox="0 0 100 100"><path d="M38 90 C30 70 18 62 22 54 C26 48 34 54 40 60 V20 a7 7 0 0 1 14 0 V48 a7 7 0 0 1 14 0 V52 a7 7 0 0 1 13 2 V58 a7 7 0 0 1 12 3 C93 76 86 90 76 92 Z" fill="#fff" stroke="#3c4a3c" stroke-width="5" stroke-linejoin="round"/></svg>');

  var iconURL = {};
  function refreshTray() {
    trayEl.innerHTML = '';
    var st = R.STAGES[G.stage];
    R.PART_ORDER.forEach(function (k) {
      if (st.tray[k] == null) return;
      var t = el('div', 'tile' + (G.tray[k] > 0 ? '' : ' empty'), trayEl);
      t.dataset.kind = k;
      var im = el('img', '', t); im.src = iconURL[k]; im.draggable = false;
      var acc = el('div', 'acc', t);
      R.PARTS[k].accept.forEach(function (a) { var ai = el('img', '', acc); ai.src = I.stimURL(a, 36); ai.draggable = false; });
      var pips = el('div', 'pips', t);
      for (var i = 0; i < st.tray[k]; i++) el('span', i < G.tray[k] ? 'on' : '', pips);
    });
  }
  function refreshStageDots() {
    stageDots.innerHTML = '';
    R.STAGES.forEach(function (s, i) {
      var d = el('span', i < G.stage ? 'done' : i === G.stage ? 'cur' : '', stageDots);
      for (var k = 0; k < [1, 2, 3][i]; k++) el('i', '', d);
    });
  }
  var lamps = [];
  function buildMeter() {
    meter.innerHTML = ''; lamps = [];
    var n = R.STAGES[G.stage].target;
    for (var i = 0; i < n; i++) lamps.push(el('span', 'lamp', meter));
  }
  function setLamps(n, short) {
    var tgt = R.STAGES[G.stage].target;
    while (lamps.length < n) lamps.push(el('span', 'lamp extra', meter));
    lamps.forEach(function (l, i) {
      l.classList.toggle('on', i < n);
      l.classList.toggle('short', !!short && i >= n && i < tgt);
    });
  }
  function refreshHeap() { heapFill.style.height = Math.min(100, G.heap / 40 * 100) + '%'; heapEl.classList.toggle('bump', true); setTimeout(function () { heapEl.classList.remove('bump'); }, 300); }
  function refreshButtons() {
    bPlay.style.display = G.mode === 'edit' ? '' : 'none';
    bReset.style.display = G.mode === 'run' ? '' : 'none';
    trayEl.classList.toggle('off', G.mode !== 'edit');
    park.gridLines.visible = G.mode === 'edit';
  }

  // ---------- 記録写真 ----------
  var snapCam = new T.PerspectiveCamera(38, 1, 0.2, 200);
  var snapQueue = [], runShots = [];
  function takeSnap(job) {
    var p = job.pos.clone();
    var v = new T.Vector3(camera.position.x - p.x, 0, camera.position.z - p.z).normalize();
    snapCam.position.set(p.x + v.x * 4.4, p.y + 2.2, p.z + v.z * 4.4);
    snapCam.lookAt(p.x, p.y + 0.2, p.z);
    var hidden = [];
    scene.traverse(function (o) { if ((o.isSprite || o === hlGroup || o === arcLine) && o.visible) { hidden.push(o); o.visible = false; } });
    var sz = 240;
    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, sz, sz); renderer.setScissor(0, 0, sz, sz);
    renderer.render(scene, snapCam);
    var c = document.createElement('canvas'); c.width = 200; c.height = 236;
    var g = c.getContext('2d');
    g.fillStyle = '#fffdf7'; g.fillRect(0, 0, 200, 236);
    var H = renderer.domElement.height, ps = sz * PR;
    g.drawImage(renderer.domElement, 0, H - ps, ps, ps, 10, 10, 180, 180);
    g.strokeStyle = 'rgba(0,0,0,0.08)'; g.strokeRect(10, 10, 180, 180);
    if (job.stim) I.stim(g, job.stim, 30, 212, 30);
    if (job.hat) { g.fillStyle = '#2f6a4f'; g.beginPath(); g.moveTo(150, 198); g.lineTo(178, 198); g.lineTo(182, 226); g.lineTo(146, 226); g.fill(); }
    g.fillStyle = 'rgba(240,220,150,0.8)'; g.save(); g.translate(100, 6); g.rotate(-0.05); g.fillRect(-28, -8, 56, 18); g.restore();
    renderer.setScissorTest(false);
    hidden.forEach(function (o) { o.visible = true; });
    runShots.push({ canvas: c, kind: job.kind });
  }
  var boardPhotos = [];
  function pinRecord(rec) {
    G.records.push(rec);
    var img = rec.canvas; img.className = 'rec';
    recList.insertBefore(img, recList.firstChild);
    var tex = new T.CanvasTexture(rec.canvas); tex.colorSpace = T.SRGBColorSpace;
    var m = K.mesh(new T.PlaneGeometry(0.76, 0.9), K.mat('#ffffff', { map: tex, unique: true, r: 0.9 }), 0, 0, 0, park.board, false);
    var slot = park.boardSlot(G.records.length - 1);
    m.position.copy(slot); m.rotation.z = (K.hash(G.records.length) - 0.5) * 0.2;
    K.mesh(K.sph(0.05, 8, 6), K.mat('#d8433a', { r: 0.3 }), 0, 0.4, 0.02, m, false);
    m.scale.setScalar(0.01); boardPhotos.push({ m: m, t0: rt + boardPhotos.length * 0.05 });
  }

  // ---------- ガラクタの山 ----------
  var heapFlights = [];
  function heapSlot(i) {
    var a = i * 2.399, r = 1.55 * Math.sqrt(K.hash(i * 1.7) * 0.85 + 0.15);
    var h = 0.3 + Math.max(0.05, 0.5 * Math.sqrt(i + 1) * (1 - r / 1.9));
    return new T.Vector3(Math.cos(a) * r, h, Math.sin(a) * r * 0.85);
  }
  function sweepToHeap(pl) {
    var c = window.PARTS3D.fallenClone(pl.vis);
    c.children.forEach(function (ch) { if (ch === pl.vis.arrow) ch.visible = false; });
    c.traverse(function (o) { if (o.material && o.material.opacity < 0.9 && o.material.transparent && o.geometry && o.geometry.type === 'ShapeGeometry') o.visible = false; });
    var from = new T.Vector3(); pl.vis.g.getWorldPosition(from);
    park.heap.worldToLocal(from);
    park.heap.add(c);
    c.position.copy(from); c.rotation.y = pl.vis.g.rotation.y;
    var slot = heapSlot(G.heap);
    G.heap++;
    heapFlights.push({ o: c, from: from, to: slot, t0: rt + heapFlights.length * 0.06, rot: new T.Euler(K.hash(G.heap) * 3, K.hash(G.heap * 2) * 6, K.hash(G.heap * 3) * 3), s: 0.72 });
  }
  function updateHeap() {
    for (var i = heapFlights.length - 1; i >= 0; i--) {
      var h = heapFlights[i], u = K.clamp((rt - h.t0) / 1.1, 0, 1);
      h.o.position.set(K.lerp(h.from.x, h.to.x, u), K.lerp(h.from.y, h.to.y, u) + Math.sin(u * Math.PI) * 5, K.lerp(h.from.z, h.to.z, u));
      h.o.rotation.set(h.rot.x * u, K.lerp(h.o.rotation.y, h.rot.y, u * 0.2), h.rot.z * u);
      h.o.scale.setScalar(K.lerp(1, h.s, u));
      if (u >= 1) { heapFlights.splice(i, 1); K.sfx.thud(); refreshHeap(); }
    }
  }

  // ---------- 段階の読み込み ----------
  function loadStage(si, fromStart) {
    G.stage = si;
    var st = R.STAGES[si];
    G.tray = {}; Object.keys(st.tray).forEach(function (k) { G.tray[k] = st.tray[k]; });
    park.setRegion(st);
    Object.keys(actorVis).forEach(function (key) {
      var v = actorVis[key];
      var on = v.stages.indexOf(si) >= 0;
      var wasOn = v.g_on;
      v.a.g.visible = on; if (v.badge) v.badge.visible = on;
      if (on && !wasOn && !fromStart && v.f.k !== 'start' && si > 0) v.enter = rt;  // 新しく来た住人は歩いて入る
      v.g_on = on;
    });
    G.mode = 'edit'; G.sim = null; G.outcome = null;
    buildMeter(); refreshTray(); refreshStageDots(); refreshButtons();
    result.className = 'result';
    camGoal = stageView(si);
    if (fromStart) { cam.tx = camGoal.tx; cam.tz = camGoal.tz; cam.dist = camGoal.dist + 10; cam.pitch = 1.15; cam.yaw = 0.35; }
    hand.classList.toggle('show', si === 0 && G.runs === 0);
  }

  // ---------- 実行 ----------
  var flightMap = {}, nFl = 0, nFired = 0, nRej = 0, idxVis = [];
  function visOfNode(n) {
    if (n.cls === 'part') { for (var i = 0; i < G.placements.length; i++) if (G.placements[i].id === n.id) return G.placements[i].vis; return null; }
    var v = actorVis[n.kind + '@' + n.x + ',' + n.z];
    return v ? v.a : null;
  }
  function startRun() {
    if (G.mode !== 'edit') return;
    K.audioOn();
    hand.classList.remove('show');
    var pls = G.placements.map(function (p) { return { id: p.id, kind: p.kind, x: p.x, z: p.z, o: p.o }; });
    G.sim = new R.Sim(R.STAGES[G.stage], pls);
    idxVis = G.sim.nodes.map(visOfNode);
    flightMap = {}; nFl = 0; nFired = 0; nRej = 0; runShots = []; snapQueue = [];
    G.sim.begin(); G.viewT = 0;
    G.mode = 'run'; G.runs++;
    G.history.push({ act: 'run', t: rt, placements: pls });
    hidePreview(); setLamps(0); refreshButtons();
    follow = null; followHold = 0;
    K.sfx.whistle();
  }
  var SFX_OF = {
    domino: 'tock', boxes: 'thud', ball: 'roll', tire: 'roll', skate: 'roll', spring: 'boing', seesaw: 'boing', balloon: 'whoosh',
    bucket: 'splash', can: 'splash', fan: 'whoosh', alarm: 'ring', mega: 'honk', umbrella: 'pop', wballoon: 'pop', pinwheel: 'ring',
    pigeons: 'flutter', napper: 'yelp', seller: 'yelp', painter: 'yelp', dog: 'bark', vendor: 'yelp', jogger: 'yelp', fountain: 'splash', trash: 'clang'
  };
  function nodePos(n, y) { return cellV(n.x, n.z, y == null ? 1 : y); }
  function processSim() {
    var s = G.sim;
    while (nFired < s.fired.length) {
      var fe = s.fired[nFired++], n = s.nodes[fe.idx];
      var snd = SFX_OF[n.kind]; if (snd && K.sfx[snd]) K.sfx[snd]();
      K.sfx.lamp(nFired);
      setLamps(nFired);
      fxStars(nodePos(n, 1.2), 6, 0.8);
      follow = nodePos(n, 0.5);
      if (n.cls === 'actor') {
        var v = idxVis[fe.idx];
        var hp = new T.Vector3(); (v.headAnchor || v.g).getWorldPosition(hp);
        if (!v.headAnchor) hp.y += 0.6;
        snapQueue.push({ t: fe.t + 0.85, pos: hp.add(new T.Vector3(0, -0.4, 0)), kind: n.kind, stim: n.inT === 'hit' && n.inVia === 'roll' ? 'roll' : n.inT });
      }
    }
    while (nFl < s.flights.length) {
      var f = s.flights[nFl++];
      if (f.kind === 'roll' || f.kind === 'jump') flightMap[f.src] = f;
      else fxFlight(f);
    }
    while (nRej < s.rejects.length) {
      var rj = s.rejects[nRej++], rn = s.nodes[rj.idx];
      fxPuff(nodePos(rn, 0.5), 7); K.sfx.tock();
    }
    if (s.foul && !s._foulShown) { s._foulShown = true; K.sfx.whistle(); fxStars(cellV(12, 2, 2.2), 10, 1.2); follow = cellV(12, 2, 0.5); }
    // 進行中の移動物を追う
    for (var i = s.flights.length - 1; i >= 0 && i >= s.flights.length - 3; i--) {
      var fl = s.flights[i];
      if (s.time >= fl.t0 && s.time <= fl.t1 && (fl.kind === 'roll' || fl.kind === 'jump')) {
        var u = (s.time - fl.t0) / (fl.t1 - fl.t0);
        follow = new T.Vector3(K.lerp(K.cellX(fl.fx), K.cellX(fl.tx), u), 0.5, K.lerp(K.cellZ(fl.fz), K.cellZ(fl.tz), u));
        break;
      }
    }
    if (s.trash && s.time >= s.trash.t0) {
      var tu = K.clamp((s.time - s.trash.t0) / (s.trash.t1 - s.trash.t0), 0, 1);
      follow = new T.Vector3(K.lerp(K.cellX(s.trash.fx), K.cellX(s.trash.x), tu), 0.8, K.lerp(K.cellZ(s.trash.fz), K.cellZ(s.trash.z), tu));
      if (!s._trashSfx) { s._trashSfx = true; K.sfx.whoosh(); }
      if (s.trash.landed && !s._landSfx) { s._landSfx = true; K.sfx.clang(); fxPuff(cellV(s.trash.x, s.trash.z, 0.3), 9); }
    }
  }
  function onFinished() {
    var s = G.sim, id = s.outcome;
    G.outcome = id;
    G.mode = 'result';
    G.history.push({ act: 'result', id: id, steps: s.steps(), t: rt });
    setLamps(s.steps(), id === 'HAT_SHORT');
    refreshButtons();
    var ok = id === 'HAT_ON';
    if (ok) {
      K.sfx.fanfare();
      var up = new T.Vector3(); uncleVis.a.headAnchor.getWorldPosition(up);
      fxConfetti(up);
      snapQueue.push({ t: G.viewT + 0.6, pos: up.clone().add(new T.Vector3(0, -0.2, 0)), kind: 'uncle', hat: true, final: true });
    } else {
      K.sfx.sad();
      // おじさんは懲りずにもう1個ポイ捨てする
      var piece = window.PEOPLE.litterPiece(G.litter);
      uncleVis.a.g.add(piece); piece.visible = false;
      var to = new T.Vector3((K.hash(G.litter * 3) - 0.5) * 2.6, 0.06, -1.1 - K.hash(G.litter * 5) * 1.2);
      uncleVis.a.toss(rt, piece, to);
      G.litter++;
    }
    setTimeout(function () { showResult(id); }, ok ? 1400 : 700);
  }
  function showResult(id) {
    resultIcon.innerHTML = '';
    var c = I.outcome(id, 220); c.className = 'oc'; resultIcon.appendChild(c);
    var ok = id === 'HAT_ON', last = G.stage === R.STAGES.length - 1;
    bNext.style.display = ok && !last ? '' : 'none';
    bRestart.style.display = ok && last ? '' : 'none';
    bRetry.style.display = '';
    result.className = 'result show ' + (ok ? 'good' : 'bad');
    result.dataset.state = id;
  }
  function commitShots() {
    if (G.outcome !== 'HAT_ON' || G._committed === G.sim) return;
    G._committed = G.sim;
    runShots.forEach(pinRecord);
    runShots = [];
  }
  function resetRun(toNext) {
    if (G.mode !== 'result' && G.mode !== 'run') return;
    if (G.outcome === 'HAT_ON') commitShots();
    var s = G.sim;
    G.placements.slice().forEach(function (pl) {
      var n = s ? s.nodes.filter(function (q) { return q.id === pl.id; })[0] : null;
      var fired = n && n.state !== 'idle';
      if (fired) sweepToHeap(pl);
      if (toNext) { scene.remove(pl.vis.g); }
    });
    if (toNext) G.placements = [];
    G.sim = null; G.outcome = null; snapQueue = []; flightMap = {};
    clearFX();
    result.className = 'result';
    if (toNext) loadStage(G.stage + 1);
    else { G.mode = 'edit'; setLamps(0); refreshButtons(); refreshTray(); camGoal = stageView(G.stage); followHold = 0; }
  }

  // ---------- 入力（タップとドラッグ） ----------
  var ray = new T.Raycaster(), ndc = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function screenRay(x, y) {
    var r = canvas.getBoundingClientRect();
    ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray;
  }
  function groundCell(x, y) {
    var p = new T.Vector3();
    if (!screenRay(x, y).ray.intersectPlane(ground, p)) return null;
    var cx = Math.floor(p.x / S + 8), cz = Math.floor(p.z / S + 5);
    return { x: cx, z: cz, p: p, inside: R.inGrid(cx, cz) };
  }
  function pickPlaced(x, y) {
    screenRay(x, y);
    var best = null, bd = 1e9;
    G.placements.forEach(function (pl) {
      var hit = ray.intersectObject(pl.vis.g, true);
      if (hit.length && hit[0].distance < bd) { bd = hit[0].distance; best = pl; }
    });
    if (!best) { var gc = groundCell(x, y); if (gc && gc.inside) best = placementAt(gc.x, gc.z); }
    return best;
  }
  function pickStart(x, y) {
    var key = Object.keys(actorVis).filter(function (k) { return actorVis[k].f.k === 'start' && actorVis[k].stages.indexOf(G.stage) >= 0; })[0];
    if (!key) return false;
    screenRay(x, y);
    if (ray.intersectObject(actorVis[key].a.g, true).length) return true;
    var gc = groundCell(x, y), f = actorVis[key].f;
    return !!(gc && gc.x === f.x && gc.z === f.z);
  }
  function overTray(x, y) {
    var r = trayEl.getBoundingClientRect();
    return x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 14 && y <= r.bottom + 10;
  }

  var pointers = {}, gesture = null, drag = null;
  function ptList() { return Object.keys(pointers).map(function (k) { return pointers[k]; }); }

  function beginDrag(kind, pl, x, y) {
    K.audioOn(); K.sfx.pick();
    var ghost = pl ? pl.vis : makePartVis(kind);
    if (!pl) scene.add(ghost.g);
    drag = { kind: kind, pl: pl, ghost: ghost, o: pl ? pl.o : defaultO(), cell: null, valid: false, x0: x, y0: y };
    hand.classList.remove('show');
    moveDrag(x, y);
  }
  function moveDrag(x, y) {
    var gc = groundCell(x, y);
    var st = R.STAGES[G.stage];
    var g = drag.ghost.g;
    g.rotation.y = K.partYaw(drag.o);
    if (!gc || overTray(x, y)) {
      drag.cell = null; drag.valid = false; hidePreview();
      if (gc) g.position.set(gc.p.x, 0.6, gc.p.z);
      g.visible = !overTray(x, y);
      return;
    }
    g.visible = true;
    var valid = gc.inside && R.canPlace(st, G.placements.map(function (p) { return { id: p.id, x: p.x, z: p.z }; }), gc.x, gc.z, drag.pl ? drag.pl.id : null);
    drag.cell = gc; drag.valid = valid;
    if (gc.inside) { g.position.set(K.cellX(gc.x), valid ? 0.25 : 0.6, K.cellZ(gc.z)); showPreview(drag.kind, gc.x, gc.z, drag.o, drag.pl ? drag.pl.id : null, valid); }
    else { g.position.set(gc.p.x, 0.6, gc.p.z); hidePreview(); }
  }
  function endDrag(x, y) {
    var d = drag; drag = null;
    if (!d) return;
    hidePreview();
    if (overTray(x, y) || !d.valid) {
      if (d.pl) { if (overTray(x, y)) { removePlacement(d.pl); K.sfx.pick(); } else { setPose(d.pl); K.sfx.nope(); } }
      else { scene.remove(d.ghost.g); if (!overTray(x, y)) K.sfx.nope(); }
      return;
    }
    if (d.pl) {
      d.pl.x = d.cell.x; d.pl.z = d.cell.z; setPose(d.pl);
      G.history.push({ act: 'move', kind: d.pl.kind, x: d.pl.x, z: d.pl.z, o: d.pl.o, t: rt });
    } else {
      scene.remove(d.ghost.g);
      var pl = addPlacement(d.kind, d.cell.x, d.cell.z, d.o);
      d.pl = pl;
    }
    K.sfx.place();
    fxPuff(cellV(d.cell.x, d.cell.z, 0.15), 6);
    showPreview(d.pl.kind, d.pl.x, d.pl.z, d.pl.o, d.pl.id, true);
    previewUntil = rt + 2.5;
  }
  var previewUntil = 0;

  canvas.addEventListener('pointerdown', function (e) {
    K.audioOn();
    canvas.setPointerCapture(e.pointerId);
    pointers[e.pointerId] = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: rt };
    var pl = ptList();
    if (pl.length === 1) {
      var target = null;
      if (G.mode === 'edit') { var p = pickPlaced(e.clientX, e.clientY); if (p) target = { part: p }; else if (pickStart(e.clientX, e.clientY)) target = { start: true }; }
      gesture = { kind: 'one', target: target, moved: false };
    } else if (pl.length === 2) {
      if (drag) return;
      var a = pl[0], b = pl[1];
      gesture = { kind: 'two', d0: Math.hypot(a.x - b.x, a.y - b.y), dist0: cam.dist, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    }
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = pointers[e.pointerId]; if (!p) return;
    var px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY;
    if (drag) { moveDrag(e.clientX, e.clientY); return; }
    if (!gesture) return;
    if (gesture.kind === 'one') {
      var moved = Math.hypot(p.x - p.x0, p.y - p.y0) > 9;
      if (moved && !gesture.moved) {
        gesture.moved = true;
        if (gesture.target && gesture.target.part && G.mode === 'edit') { beginDrag(gesture.target.part.kind, gesture.target.part, p.x, p.y); return; }
      }
      if (gesture.moved) {
        cam.yaw -= (p.x - px) * 0.0065;
        cam.pitch = K.clamp(cam.pitch + (p.y - py) * 0.005, 0.32, 1.4);
        camGoal = null; followHold = rt + 3;
      }
    } else if (gesture.kind === 'two') {
      var l = ptList(); if (l.length < 2) return;
      var a = l[0], b = l[1];
      var dd = Math.hypot(a.x - b.x, a.y - b.y);
      cam.dist = K.clamp(gesture.dist0 * gesture.d0 / Math.max(20, dd), 9, 52);
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var k = cam.dist * 0.0021;
      var ddx = mx - gesture.mx, ddy = my - gesture.my;
      cam.tx -= (Math.cos(cam.yaw) * ddx + Math.sin(cam.yaw) * ddy) * k;
      cam.tz -= (-Math.sin(cam.yaw) * ddx + Math.cos(cam.yaw) * ddy) * k;
      cam.tx = K.clamp(cam.tx, -22, 22); cam.tz = K.clamp(cam.tz, -16, 16);
      gesture.mx = mx; gesture.my = my;
      camGoal = null; followHold = rt + 3;
    }
  });
  function pointerEnd(e) {
    var p = pointers[e.pointerId]; if (!p) return;
    delete pointers[e.pointerId];
    if (drag) { endDrag(e.clientX, e.clientY); gesture = null; return; }
    if (gesture && gesture.kind === 'one' && !gesture.moved && rt - p.t0 < 0.6) {
      var tg = gesture.target;
      if (tg && tg.part && G.mode === 'edit') {
        tg.part.o = (tg.part.o + 1) % 4; setPose(tg.part); K.sfx.turn();
        G.history.push({ act: 'turn', kind: tg.part.kind, x: tg.part.x, z: tg.part.z, o: tg.part.o, t: rt });
        showPreview(tg.part.kind, tg.part.x, tg.part.z, tg.part.o, tg.part.id, true); previewUntil = rt + 2.5;
      } else if (tg && tg.start) startRun();
    }
    if (ptList().length === 0) gesture = null;
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); cam.dist = K.clamp(cam.dist * (1 + e.deltaY * 0.001), 9, 52); camGoal = null; }, { passive: false });

  trayEl.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('.tile'); if (!t || G.mode !== 'edit') return;
    var k = t.dataset.kind; if (!(G.tray[k] > 0)) { K.audioOn(); K.sfx.nope(); return; }
    e.preventDefault();
    beginDrag(k, null, e.clientX, e.clientY);
    var id = e.pointerId;
    function mv(ev) { if (ev.pointerId === id && drag) moveDrag(ev.clientX, ev.clientY); }
    function up(ev) { if (ev.pointerId !== id) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); endDrag(ev.clientX, ev.clientY); }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });

  function tapBtn(b, fn) { b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); b.addEventListener('click', function (e) { e.stopPropagation(); K.audioOn(); fn(); }); }
  tapBtn(bPlay, startRun);
  tapBtn(bReset, function () { if (G.mode === 'run') { G.sim.finish(); onFinished(); } });
  tapBtn(bRetry, function () { resetRun(false); });
  tapBtn(bNext, function () { resetRun(true); });
  tapBtn(bRestart, function () { location.href = location.pathname; });
  tapBtn(bHome, function () { camGoal = stageView(G.stage); });
  tapBtn(bSound, function () { K.setMuted(!K.isMuted()); bSound.innerHTML = K.isMuted() ? I.svg.mute : I.svg.sound; });

  // ---------- 1コマ ----------
  var trashLandV = new T.Vector3(), tmpV = new T.Vector3();
  var env = {
    rt: 0, mode: 'edit', trash: null, trashLand: null,
    flight: function (idx) { return idx >= 0 ? flightMap[idx] || null : null; }
  };
  function computeTrashLand() {
    var s = G.sim; if (!s || !s.trash) return null;
    var tr = s.trash, n = s.at(tr.x, tr.z);
    var base = trashVis.a.g.position;
    if (n && (n.cls === 'uncle' || (n.cls === 'actor' && R.isPersonKind(n.kind)))) {
      var v = n.cls === 'uncle' ? uncleVis.a : idxVis[n.idx];
      if (n.cls === 'uncle' && s.foul) {
        return { x: (tr.x - tr.fx) * S, y: 0, z: (tr.z - tr.fz) * S + 0.9, onHead: false };
      }
      v.headAnchor.getWorldPosition(trashLandV);
      return { x: trashLandV.x - base.x, y: trashLandV.y - 0.62, z: trashLandV.z - base.z, onHead: true };
    }
    return { x: (tr.x - tr.fx) * S, y: 0, z: (tr.z - tr.fz) * S, onHead: false };
  }
  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1.2 ? 52 : 42;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  var last = performance.now(), paused = false;
  function frame(now) {
    var dt = K.clamp((now - last) / 1000, 0, 0.05); last = now;
    if (!paused) { tick(dt); render(); }
    requestAnimationFrame(frame);
  }
  function tick(dt) {
    rt += dt; env.rt = rt; env.mode = G.mode;
    var s = G.sim;
    if (G.mode === 'run' && s) {
      s.step(dt); G.viewT = s.time; processSim();
      if (s.finished) onFinished();
    } else if (s) { G.viewT += dt; processSim(); }
    env.trash = s ? s.trash : null;
    env.trashLand = computeTrashLand();
    var t = G.viewT;
    // 住人
    Object.keys(actorVis).forEach(function (key) {
      var v = actorVis[key];
      if (!v.a.g.visible) return;
      var node = v.idle;
      if (s) { var n = s.at(v.f.x, v.f.z); if (n && n.kind === v.f.k) node = n; }
      v.a.update(node, s ? t : 0, env);
      if (v.enter) {
        var u = K.clamp((rt - v.enter) / 2.6, 0, 1);
        var off = (1 - K.easeOut(u)) * 9;
        v.a.g.position.set(K.cellX(v.f.x), (v.f.k === 'pigeons' ? (1 - u) * 4 : 0), K.cellZ(v.f.z) + off);
        if (v.a.R && u < 1) v.a.R.run(rt * 12, 0.8);
        if (u >= 1) { v.enter = 0; v.a.g.position.set(K.cellX(v.f.x), 0, K.cellZ(v.f.z)); }
      }
      if (v.badge) v.badge.visible = G.mode === 'edit' && v.a.g.visible && !drag && !v.enter;
    });
    // 置いた部品
    G.placements.forEach(function (pl) {
      var node = pl.vis.idle;
      if (s) { var n = s.at(pl.x, pl.z); if (n && n.id === pl.id) node = n; }
      if (drag && drag.pl === pl) node = pl.vis.idle;
      pl.vis.update(node, s ? t : 0, env);
      pl.vis.arrow.visible = G.mode === 'edit';
    });
    if (drag && !drag.pl) drag.ghost.update(drag.ghost.idle, 0, env);
    updateFX(); updateHeap();
    boardPhotos.forEach(function (b) { var u = K.clamp((rt - b.t0) / 0.5, 0.01, 1); b.m.scale.setScalar(K.easeOut(u)); });
    if (!drag && previewUntil && rt > previewUntil) { hidePreview(); previewUntil = 0; }
    hlPool.forEach(function (m) { if (m.visible && m.userData.pulse) m.material.opacity = 0.45 + Math.sin(rt * 8) * 0.2; });
    park.update(rt);
    // カメラ
    if (G.mode === 'run' && follow && rt > followHold) camToward({ tx: follow.x, tz: follow.z + 1.0, dist: 19, pitch: 0.9 }, Math.min(1, dt * 1.6));
    else if (G.mode === 'result' && rt > followHold && G.sim && G.sim.trash) camToward({ tx: K.cellX(12), tz: K.cellZ(4.4), dist: 17, pitch: 0.8 }, Math.min(1, dt * 1.2));
    else if (camGoal) { camToward(camGoal, Math.min(1, dt * 2.2)); if (Math.abs(cam.dist - camGoal.dist) < 0.05 && Math.abs(cam.tx - camGoal.tx) < 0.05) camGoal = null; }
    applyCam();
    if (snapQueue.length && G.viewT >= snapQueue[0].t) takeSnap(snapQueue.shift());
    if (G.outcome === 'HAT_ON' && !snapQueue.length && runShots.length && G._committed !== G.sim) {
      // 次の操作を待たずに掲示板へ貼る
      commitShots();
    }
  }
  function render() {
    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    renderer.render(scene, camera);
  }

  // ---------- 部品の絵（実物の立体を撮る） ----------
  (function makeIcons() {
    var iscene = new T.Scene();
    iscene.add(new T.HemisphereLight('#ffffff', '#8a9a7a', 1.2));
    var dl = new T.DirectionalLight('#fff4e0', 2.2); dl.position.set(-3, 5, 4); iscene.add(dl);
    var icam = new T.PerspectiveCamera(30, 1, 0.1, 50);
    var sz = 112;
    renderer.setClearColor('#fbf3df');
    R.PART_ORDER.forEach(function (k) {
      var p = window.PARTS3D.make(k);
      iscene.add(p.g);
      p.update({ state: 'idle', tFire: -1, idx: -1 }, 0, { rt: 0, flight: function () { return null; } });
      p.g.rotation.y = -0.55;
      var box = new T.Box3().setFromObject(p.g), c = box.getCenter(new T.Vector3()), sz3 = box.getSize(new T.Vector3());
      var r = Math.max(sz3.x, sz3.y, sz3.z);
      icam.position.set(c.x + r * 0.9, c.y + r * 0.85, c.z + r * 2.3); icam.lookAt(c);
      renderer.setScissorTest(true); renderer.setViewport(0, 0, sz, sz); renderer.setScissor(0, 0, sz, sz);
      renderer.clear(); renderer.render(iscene, icam);
      var cv = document.createElement('canvas'); cv.width = cv.height = sz * PR;
      cv.getContext('2d').drawImage(renderer.domElement, 0, renderer.domElement.height - sz * PR, sz * PR, sz * PR, 0, 0, sz * PR, sz * PR);
      iconURL[k] = cv.toDataURL();
      iscene.remove(p.g);
    });
    renderer.setScissorTest(false);
    renderer.setClearColor('#000000');
  })();

  // ---------- 開始 ----------
  var startStage = K.clamp(parseInt(qs.get('stage') || '1', 10) - 1, 0, 2);
  loadStage(startStage, true);
  refreshHeap();

  // 検証用の窓口（ゲームは使わない）
  window.__c233 = {
    G: G, R: R, cam: cam,
    state: function () {
      return {
        stage: G.stage + 1, mode: G.mode, outcome: G.outcome, steps: G.sim ? G.sim.steps() : 0,
        fired: G.sim ? G.sim.fired.map(function (f) { return G.sim.nodes[f.idx].kind; }) : [],
        placements: G.placements.map(function (p) { return { kind: p.kind, x: p.x, z: p.z, o: p.o }; }),
        tray: Object.assign({}, G.tray), records: G.records.length, heap: G.heap, litter: G.litter,
        trash: G.sim && G.sim.trash ? { x: G.sim.trash.x, z: G.sim.trash.z, landed: !!G.sim.trash.landed } : null,
        foul: G.sim ? G.sim.foul : null, camera: { x: camera.position.x, y: camera.position.y, z: camera.position.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist },
        resultShown: result.classList.contains('show'), buttons: { next: bNext.style.display !== 'none' && result.classList.contains('show'), retry: result.classList.contains('show') }
      };
    },
    cellToScreen: function (x, z, y) {
      var v = new T.Vector3(K.cellX(x), y || 0, K.cellZ(z)).project(camera);
      var r = canvas.getBoundingClientRect();
      return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    },
    tileRect: function (kind) { var t = trayEl.querySelector('[data-kind="' + kind + '"]'); if (!t) return null; var r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
    place: function (kind, x, z, o) { return !!addPlacement(kind, x, z, o); },
    run: function () { startRun(); },
    retry: function () { resetRun(false); },
    next: function () { resetRun(true); },
    snapCamera: function (v) { Object.assign(cam, v); camGoal = null; applyCam(); },
    pause: function (v) { paused = v; },
    step: function (sec, h) { var n = Math.round(sec / (h || 1 / 60)); for (var i = 0; i < n; i++) tick(h || 1 / 60); render(); },
    render: render
  };
  requestAnimationFrame(frame);
})();
