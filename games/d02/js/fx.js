'use strict';
/* 粒・しずく・土ぼこり・足あと・花びら */
var FX = (function () {
  var L = G.L;
  var parts = [];
  var marks = [];   // 地面に残るもの（足あと・しめったあと）
  var puffSprite = null;

  function makeSprites() {
    var s = 64;
    puffSprite = U.makeCanvas(s, s);
    var c = puffSprite.getContext('2d');
    var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(236,222,196,0.75)');
    g.addColorStop(0.5, 'rgba(230,214,186,0.35)');
    g.addColorStop(1, 'rgba(230,214,186,0)');
    c.fillStyle = g; c.fillRect(0, 0, s, s);
  }

  function add(p) {
    if (parts.length > 420) parts.shift();
    parts.push(p);
  }

  // 着地の土ぼこり
  function dust(x, y, strength) {
    var n = Math.round(4 + strength * 4);
    for (var i = 0; i < n; i++) {
      add({ t: 'dust', x: x + U.rand(-14, 14), y: y - U.rand(0, 6), vx: (i % 2 ? 1 : -1) * U.rand(20, 70) * strength, vy: -U.rand(5, 25), r: U.rand(8, 14), vr: U.rand(18, 34), life: 0, dur: U.rand(0.7, 1.2) });
    }
    for (i = 0; i < 10 + strength * 10; i++) {
      add({ t: 'soil', x: x + U.rand(-8, 8), y: y - 2, vx: U.rand(-110, 110) * strength, vy: -U.rand(80, 260) * strength, gy: y + U.rand(-10, 16), s: U.rand(0.9, 2), col: U.pick(['#8f7350', '#a88a62', '#6f583c']), life: 0, dur: U.rand(2.5, 4), landed: false });
    }
  }

  // 台からとぶ水しずく（朝つゆ）
  function drops(x, y, n, spread) {
    for (var i = 0; i < n; i++) {
      add({ t: 'drop', x: x + U.rand(-spread, spread), y: y, vx: U.rand(-90, 90), vy: -U.rand(120, 300), gy: L.pathY + U.rand(-14, 18), s: U.rand(1.6, 3), life: 0, dur: 4 });
    }
  }

  function petals(x, y, col, n) {
    for (var i = 0; i < n; i++) {
      add({ t: 'petal', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: U.rand(-40, 40), vy: -U.rand(30, 90), rot: U.rand(0, 6), vrot: U.rand(-5, 5), col: col, gy: y + U.rand(6, 40), life: 0, dur: U.rand(9, 14), landed: false, ph: U.rand(0, 6) });
    }
  }

  function glint(x, y, size) {
    add({ t: 'glint', x: x, y: y, s: size || 10, life: 0, dur: 0.6 });
  }

  function ring(x, y) {
    add({ t: 'ring', x: x, y: y, life: 0, dur: 0.5 });
  }

  function footprints(x, y, kind, facing) {
    var f = facing || 1;
    if (marks.length > 60) marks.splice(0, 4);
    var offs = kind === 'chick' ? [[-6, -3], [6, 3]] : [[-12, -4], [-12, 5], [8, -3], [10, 4]];
    offs.forEach(function (o, i) {
      marks.push({ t: 'paw', kind: kind, x: x + o[0] * f, y: y + o[1], life: 0, dur: 50 + i, f: f });
    });
  }

  function wet(x, y, r) {
    if (marks.length > 60) marks.splice(0, 1);
    marks.push({ t: 'wet', x: x, y: y, r: r, life: 0, dur: U.rand(6, 9) });
  }

  function update(dt) {
    var g = G.GRAV;
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life += dt;
      if (p.t === 'dust') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.1, dt); p.vy *= Math.pow(0.2, dt);
        p.r += p.vr * dt;
      } else if (p.t === 'soil') {
        if (!p.landed) {
          p.vy += g * 0.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.vy > 0 && p.y >= p.gy) { p.y = p.gy; p.landed = true; }
        }
      } else if (p.t === 'drop') {
        p.vy += g * 0.7 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.vy > 0 && p.y >= p.gy) {
          if (Scene.inPond(p.x, p.y, -0.02)) {
            Scene.addRipple(p.x, p.y, 14);
          } else {
            wet(p.x, p.y, p.s * 2.2);
          }
          parts.splice(i, 1); continue;
        }
      } else if (p.t === 'petal') {
        if (!p.landed) {
          p.vy = Math.min(p.vy + 160 * dt, 38);
          p.vx = p.vx * Math.pow(0.4, dt) + (G.wind * 25 + Math.sin(p.life * 3 + p.ph) * 20) * dt * 3;
          p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vrot * dt;
          if (p.y >= p.gy) {
            if (Scene.inPond(p.x, p.y, -0.03)) { Scene.addFloater(p.x, p.y, p.col, 'petal'); Scene.addRipple(p.x, p.y, 10); parts.splice(i, 1); continue; }
            p.landed = true;
          }
        }
      }
      if (p.life >= p.dur) parts.splice(i, 1);
    }
    for (i = marks.length - 1; i >= 0; i--) {
      marks[i].life += dt;
      if (marks[i].life >= marks[i].dur) marks.splice(i, 1);
    }
  }

  function pawShape(c, m, a) {
    var s = Scene.ds(m.y);
    c.fillStyle = 'rgba(105,80,50,' + (0.42 * a) + ')';
    if (m.kind === 'chick') {
      c.strokeStyle = c.fillStyle; c.lineWidth = 1.3 * s;
      c.beginPath();
      c.moveTo(m.x - 3 * s * m.f, m.y); c.lineTo(m.x + 4 * s * m.f, m.y - 1.2 * s);
      c.moveTo(m.x - 3 * s * m.f, m.y); c.lineTo(m.x + 4 * s * m.f, m.y + 1.6 * s);
      c.moveTo(m.x - 3 * s * m.f, m.y); c.lineTo(m.x + 4.5 * s * m.f, m.y + 0.2 * s);
      c.stroke();
      return;
    }
    U.ellipse(c, m.x, m.y, 3.4 * s, 1.6 * s); c.fill();
    for (var i = 0; i < 3; i++) {
      U.ellipse(c, m.x + (3.6 + (i === 1 ? 0.8 : 0)) * s * m.f, m.y + (i - 1) * 1.5 * s, 1.1 * s, 0.6 * s); c.fill();
    }
    c.fillStyle = 'rgba(255,245,225,' + (0.25 * a) + ')';
    U.ellipse(c, m.x - 0.6 * s, m.y - 0.9 * s, 3 * s, 0.6 * s); c.fill();
  }

  function drawGround(c) {
    marks.forEach(function (m) {
      var a = Math.min(1, (m.dur - m.life) / (m.dur * 0.5)) * Math.min(1, m.life * 6);
      if (m.t === 'wet') {
        c.fillStyle = 'rgba(110,85,55,' + (0.35 * a) + ')';
        U.ellipse(c, m.x, m.y, m.r * Scene.ds(m.y), m.r * 0.4 * Scene.ds(m.y)); c.fill();
      } else pawShape(c, m, a);
    });
    // 地面におちた土つぶ・花びら
    parts.forEach(function (p) {
      var a;
      if (p.t === 'soil' && p.landed) {
        a = Math.min(1, (p.dur - p.life) / 1.5);
        c.fillStyle = U.rgba(p.col, a * 0.9);
        c.fillRect(p.x, p.y, p.s, p.s * 0.7);
      } else if (p.t === 'petal' && p.landed) {
        a = Math.min(1, (p.dur - p.life) / 3);
        c.globalAlpha = a;
        c.fillStyle = p.col; U.ellipse(c, p.x, p.y, 3.2, 1.5, p.rot); c.fill();
        c.globalAlpha = 1;
      }
    });
  }

  function drawAir(c) {
    parts.forEach(function (p) {
      var k = p.life / p.dur, a;
      if (p.t === 'dust') {
        a = (1 - k) * 0.85;
        c.globalAlpha = a;
        c.drawImage(puffSprite, p.x - p.r, p.y - p.r * 0.75, p.r * 2, p.r * 1.5);
        c.globalAlpha = 1;
      } else if (p.t === 'soil' && !p.landed) {
        c.fillStyle = p.col; c.fillRect(p.x, p.y, p.s, p.s);
      } else if (p.t === 'drop') {
        var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        var ang = Math.atan2(p.vy, p.vx);
        c.fillStyle = 'rgba(190,230,250,0.85)';
        U.ellipse(c, p.x, p.y, p.s * (1 + Math.min(sp, 400) / 400 * 0.6), p.s * 0.85, ang); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.95)';
        U.ellipse(c, p.x - p.s * 0.3, p.y - p.s * 0.3, p.s * 0.35, p.s * 0.3); c.fill();
      } else if (p.t === 'petal' && !p.landed) {
        c.fillStyle = p.col;
        U.ellipse(c, p.x, p.y, 3.4, 1.6 + Math.abs(Math.sin(p.rot)) * 1.2, p.rot); c.fill();
      } else if (p.t === 'glint') {
        a = Math.sin(k * Math.PI);
        var s = p.s * (0.6 + k * 0.6);
        c.strokeStyle = 'rgba(255,255,240,' + a + ')'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(p.x - s, p.y); c.lineTo(p.x + s, p.y); c.moveTo(p.x, p.y - s); c.lineTo(p.x, p.y + s); c.stroke();
        c.fillStyle = 'rgba(255,255,240,' + a + ')'; U.ellipse(c, p.x, p.y, 2.2, 2.2); c.fill();
      } else if (p.t === 'ring') {
        a = (1 - k) * 0.6;
        c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.lineWidth = 3 * (1 - k) + 0.5;
        U.ellipse(c, p.x, p.y, 10 + k * 34, (10 + k * 34) * 0.9); c.stroke();
      }
    });
  }

  function rescale(sx, dy) {
    parts.forEach(function (p) { p.x *= sx; p.y += dy; if (p.gy !== undefined) p.gy += dy; });
    marks.forEach(function (m) { m.x *= sx; m.y += dy; });
  }

  return { makeSprites: makeSprites, dust: dust, drops: drops, petals: petals, glint: glint, ring: ring, footprints: footprints, wet: wet, update: update, drawGround: drawGround, drawAir: drawAir, rescale: rescale };
})();
