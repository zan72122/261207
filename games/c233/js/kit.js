/* 共通の道具：材質、形、手描きテクスチャ、効果音 */
(function () {
  'use strict';
  var T = THREE;
  var K = {};
  K.S = 2;                       // 1マスの大きさ（m）
  K.cellX = function (x) { return (x - 7.5) * K.S; };
  K.cellZ = function (z) { return (z - 4.5) * K.S; };
  K.partYaw = function (o) { return -o * Math.PI / 2; };           // 部品は +X が前
  K.personYaw = function (o) { return [Math.PI / 2, 0, -Math.PI / 2, Math.PI][o]; }; // 人は +Z が前
  K.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  K.ease = function (t) { t = K.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  K.easeOut = function (t) { t = K.clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); };
  K.easeIn = function (t) { t = K.clamp(t, 0, 1); return t * t; };
  K.lerp = function (a, b, t) { return a + (b - a) * t; };
  K.hash = function (i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  var matCache = {};
  K.mat = function (color, o) {
    o = o || {};
    var key = color + '|' + (o.r || 0.7) + '|' + (o.m || 0) + '|' + (o.e || '') + '|' + (o.t || '') + '|' + (o.side || '') + '|' + (o.flat ? 1 : 0);
    if (!o.unique && matCache[key]) return matCache[key];
    var m = new T.MeshStandardMaterial({
      color: color, roughness: o.r == null ? 0.7 : o.r, metalness: o.m || 0,
      flatShading: !!o.flat
    });
    if (o.e) { m.emissive = new T.Color(o.e); m.emissiveIntensity = o.ei || 1; }
    if (o.t != null) { m.transparent = true; m.opacity = o.t; m.depthWrite = o.dw == null ? o.t > 0.9 : o.dw; }
    if (o.side) m.side = T.DoubleSide;
    if (o.map) m.map = o.map;
    if (!o.unique) matCache[key] = m;
    return m;
  };
  K.mesh = function (geo, mat, x, y, z, parent, shadow) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    if (parent) parent.add(m);
    return m;
  };
  K.group = function (parent, x, y, z) {
    var g = new T.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (parent) parent.add(g);
    return g;
  };
  // 角の丸い箱
  K.rbox = function (w, h, d, r, seg) {
    r = Math.min(r, w / 2, h / 2, d / 2) * 0.999;
    seg = seg || 3;
    var g = new T.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
    var p = g.attributes.position, v = new T.Vector3(), hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      var cx = K.clamp(v.x, -hw, hw), cy = K.clamp(v.y, -hh, hh), cz = K.clamp(v.z, -hd, hd);
      var dx = v.x - cx, dy = v.y - cy, dz = v.z - cz, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      p.setXYZ(i, cx + dx / l * r, cy + dy / l * r, cz + dz / l * r);
    }
    g.computeVertexNormals();
    return g;
  };
  K.cap = function (r, len, rs, cs) { return new T.CapsuleGeometry(r, len, cs || 5, rs || 12); };
  K.sph = function (r, ws, hs) { return new T.SphereGeometry(r, ws || 18, hs || 14); };
  K.cyl = function (rt, rb, h, s, open) { return new T.CylinderGeometry(rt, rb, h, s || 16, 1, !!open); };
  K.tor = function (r, t, rs, ts, arc) { return new T.TorusGeometry(r, t, rs || 8, ts || 24, arc == null ? Math.PI * 2 : arc); };

  // 手描きテクスチャ
  K.canvasTex = function (w, h, draw, repeat) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); draw(g, w, h);
    var t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  };
  K.noiseFill = function (g, w, h, base, spread, n, sz) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (var i = 0; i < n; i++) {
      var a = K.hash(i * 3.1) , b = K.hash(i * 7.7), c = K.hash(i * 1.3);
      g.fillStyle = 'rgba(' + spread + ',' + (0.04 + c * 0.08) + ')';
      g.fillRect(a * w, b * h, sz * (0.5 + c), sz * (0.5 + c));
    }
  };

  // 効果音（Web Audio で合成）
  var AC = null, master = null, muted = false;
  K.audioOn = function () {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    AC = new C();
    master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination);
  };
  K.setMuted = function (m) { muted = m; if (master) master.gain.value = m ? 0 : 0.55; };
  K.isMuted = function () { return muted; };
  function env(node, t0, a, d, peak) {
    node.gain.setValueAtTime(0.0001, t0);
    node.gain.exponentialRampToValueAtTime(peak, t0 + a);
    node.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }
  K.tone = function (f, dur, type, vol, slide, delay) {
    if (!AC || muted) return;
    var t0 = AC.currentTime + (delay || 0);
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t0 + dur);
    env(g, t0, 0.01, dur, vol || 0.2);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  };
  var noiseBuf = null;
  K.noise = function (dur, freq, q, vol, delay, type) {
    if (!AC || muted) return;
    if (!noiseBuf) {
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var t0 = AC.currentTime + (delay || 0);
    var s = AC.createBufferSource(); s.buffer = noiseBuf;
    var f = AC.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 1;
    var g = AC.createGain(); env(g, t0, 0.01, dur, vol || 0.2);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
  };
  K.sfx = {
    pick: function () { K.tone(660, 0.08, 'triangle', 0.12); },
    place: function () { K.tone(330, 0.1, 'triangle', 0.18, 0.7); K.noise(0.06, 900, 2, 0.08); },
    turn: function () { K.tone(520, 0.06, 'square', 0.06); K.tone(780, 0.06, 'square', 0.05, 1, 0.05); },
    nope: function () { K.tone(180, 0.18, 'sawtooth', 0.08, 0.8); },
    tock: function () { K.noise(0.05, 2400, 6, 0.2); K.tone(900, 0.05, 'sine', 0.08); },
    roll: function () { K.noise(0.5, 300, 0.8, 0.08); },
    boing: function () { K.tone(220, 0.35, 'sine', 0.25, 3); },
    splash: function () { K.noise(0.45, 1600, 0.7, 0.25); K.noise(0.25, 500, 1, 0.12, 0.05); },
    whoosh: function () { K.noise(0.6, 700, 0.5, 0.15, 0, 'lowpass'); },
    ring: function () { for (var i = 0; i < 6; i++) { K.tone(1760, 0.07, 'square', 0.05, 1, i * 0.08); K.tone(2093, 0.07, 'square', 0.04, 1, i * 0.08 + 0.04); } },
    honk: function () { K.tone(330, 0.3, 'sawtooth', 0.12, 0.9); K.tone(415, 0.3, 'sawtooth', 0.08, 0.9); },
    flutter: function () { for (var i = 0; i < 8; i++) K.noise(0.05, 1800 + i * 90, 3, 0.07, i * 0.05); },
    pop: function () { K.noise(0.08, 3000, 1, 0.3); K.tone(180, 0.08, 'sine', 0.2, 0.5); },
    yelp: function () { K.tone(520, 0.12, 'triangle', 0.14, 1.6); },
    bark: function () { K.tone(380, 0.08, 'sawtooth', 0.12, 0.6); K.tone(360, 0.09, 'sawtooth', 0.12, 0.6, 0.16); },
    clang: function () { K.tone(520, 0.6, 'triangle', 0.15, 0.98); K.tone(783, 0.5, 'sine', 0.1); K.noise(0.1, 3200, 2, 0.12); },
    thud: function () { K.tone(110, 0.2, 'sine', 0.25, 0.5); K.noise(0.12, 400, 1, 0.12); },
    fanfare: function () { [523, 659, 784, 1047].forEach(function (f, i) { K.tone(f, 0.22, 'triangle', 0.16, 1, i * 0.12); }); K.tone(1047, 0.6, 'triangle', 0.14, 1, 0.5); },
    sad: function () { [392, 370, 349, 330].forEach(function (f, i) { K.tone(f, 0.28, 'sawtooth', 0.06, 0.97, i * 0.22); }); },
    whistle: function () { K.tone(1900, 0.16, 'sine', 0.14, 1.05); K.tone(1900, 0.3, 'sine', 0.14, 1.02, 0.2); },
    lamp: function (i) { K.tone(600 + i * 70, 0.12, 'sine', 0.1); }
  };
  window.K = K;
})();
