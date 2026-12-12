// d06 — 道具：たまご・ボウル・こむぎこの袋・牛乳びん・あわだて器・フライパン・かまど・火・葉っぱのお皿・ミトン
(function () {
  'use strict';
  const D6 = window.D6;
  const P = (D6.props = {});
  const rnd = D6.rnd, r = D6.r;
  const TAU = Math.PI * 2;

  // 配置（設計座標：高さ 834）
  D6.A = { x: 560, y: 600 };   // ボウルのふちの中心
  D6.B = { x: 1500, y: 585 };  // フライパンのふちの中心
  P.BOWL = { rx: 250, ry: 88 };
  P.EGG = { dx: 0, dy: -70, rx: 150, ry: 200 };
  P.PAN = { rx: 240, ry: 86, wall: 42 };

  // ボウルの中身の表面（level 0..1）
  P.surf = function (level, x = D6.A.x, y = D6.A.y) {
    return { x, y: y + 30 - level * 14, rx: 214 + level * 14, ry: 75 + level * 5 };
  };

  P.eggPts = function (rx, ry, n = 72) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU;
      pts.push([rx * Math.sin(t) * (1 - 0.13 * Math.cos(t)), -ry * Math.cos(t)]);
    }
    return pts;
  };

  P.build = function (K) {
    P.K = K;
    D6.seed(4242);
    buildEgg(K); buildBowl(K); buildSack(K); buildBottle(K); buildPan(K); buildHearth(K); buildLeaves(K); buildMitt(K); buildButter(K);
    P.puff = D6.softDot(64, '#ffffff');
    P.steamDot = D6.softDot(96, '#ffffff');
    P.glowDot = D6.softDot(128, '#ffb347');
    P.warmDot = D6.softDot(96, '#fff0c8');
  };

  // ---------- たまご ----------
  function paintEgg(g, rx, ry) {
    const pts = P.eggPts(rx, ry);
    D6.path(g, pts);
    const gr = g.createRadialGradient(-rx * 0.38, -ry * 0.42, 6, -rx * 0.05, -ry * 0.02, ry * 1.25);
    gr.addColorStop(0, '#fffdf8'); gr.addColorStop(0.32, '#f8efe0'); gr.addColorStop(0.68, '#e9dbc4'); gr.addColorStop(1, '#bfa98a');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    // 下から照り返し
    const gb = g.createLinearGradient(0, ry * 0.4, 0, ry);
    gb.addColorStop(0, 'rgba(255,240,210,0)'); gb.addColorStop(1, 'rgba(255,236,200,0.35)');
    g.fillStyle = gb; g.fillRect(-rx * 1.2, ry * 0.4, rx * 2.4, ry);
    // 殻のつぶつぶ
    const dots = new D6.Dots();
    for (let i = 0; i < 2600; i++) {
      const x = rnd(-rx, rx), y = rnd(-ry, ry);
      dots.add(r() < 0.5 ? 'rgb(214,196,170)' : 'rgb(255,252,244)', 0.22, x, y, rnd(0.6, 1.6), rnd(0.6, 1.4), 0);
    }
    for (let i = 0; i < 60; i++) dots.add('rgb(196,170,140)', 0.25, rnd(-rx, rx), rnd(-ry, ry), rnd(1.2, 3), rnd(1, 2.2), rnd(3));
    dots.flush(g);
    // つや
    const gh = g.createRadialGradient(-rx * 0.42, -ry * 0.5, 0, -rx * 0.42, -ry * 0.5, rx * 0.42);
    gh.addColorStop(0, 'rgba(255,255,255,0.85)'); gh.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gh; g.beginPath(); g.ellipse(-rx * 0.42, -ry * 0.5, rx * 0.3, ry * 0.36, -0.35, 0, TAU); g.fill();
    g.restore();
  }
  function buildEgg(K) {
    const e = P.EGG;
    P.eggSpr = D6.sprite(-e.rx - 6, -e.ry - 6, e.rx + 6, e.ry + 6, K, (g) => paintEgg(g, e.rx, e.ry));
    // 殻のかけら（地面に転がっている半分）用の内側の色
  }

  // ---------- ボウル ----------
  function buildBowl(K) {
    const RX = P.BOWL.rx, RY = P.BOWL.ry;
    P.bowlShadow = D6.sprite(-RX - 60, -20, RX + 80, 230, K, (g) => {
      D6.shadow(g, 40, 178, 240, 40, 0.42);
      D6.shadow(g, 20, 172, 150, 24, 0.35);
    });
    P.bowlInner = D6.sprite(-RX - 14, -RY - 14, RX + 14, RY + 14, K, (g) => {
      g.save();
      g.beginPath(); g.ellipse(0, 0, RX - 5, RY - 3, 0, 0, TAU); g.clip();
      const gr = g.createLinearGradient(-RX, 0, RX, 0);
      gr.addColorStop(0, '#d3c9b6'); gr.addColorStop(0.45, '#ece5d7'); gr.addColorStop(1, '#fbf8f0');
      g.fillStyle = gr; g.fillRect(-RX, -RY, RX * 2, RY * 2);
      const gd = g.createRadialGradient(-20, RY * 0.9, 10, 0, RY * 0.6, RX * 0.95);
      gd.addColorStop(0, 'rgba(110,90,70,0.32)'); gd.addColorStop(1, 'rgba(110,90,70,0)');
      g.fillStyle = gd; g.fillRect(-RX, -RY, RX * 2, RY * 2);
      // 奥の壁に空のうつりこみ
      const gs = g.createRadialGradient(RX * 0.3, -RY * 0.62, 0, RX * 0.3, -RY * 0.62, RX * 0.5);
      gs.addColorStop(0, 'rgba(255,255,255,0.75)'); gs.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gs; g.beginPath(); g.ellipse(RX * 0.3, -RY * 0.62, RX * 0.5, RY * 0.22, 0.05, 0, TAU); g.fill();
      g.restore();
      // 奥のふち
      g.lineCap = 'round';
      g.strokeStyle = '#efe6d5'; g.lineWidth = 12;
      g.beginPath(); g.ellipse(0, 0, RX, RY, 0, Math.PI, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(0, -3, RX - 2, RY - 1, 0, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
      g.strokeStyle = 'rgba(120,100,80,0.35)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 3, RX - 6, RY - 4, 0, Math.PI, TAU); g.stroke();
    });
    P.bowlFront = D6.sprite(-RX - 14, -14, RX + 14, 200, K, (g) => {
      const body = () => {
        g.beginPath(); g.moveTo(-RX, 0);
        g.bezierCurveTo(-RX + 4, 78, -165, 150, -112, 168);
        g.ellipse(0, 168, 112, 18, 0, Math.PI, 0, true);
        g.bezierCurveTo(165, 150, RX - 4, 78, RX, 0);
        g.ellipse(0, 0, RX, RY, 0, 0, Math.PI, false);
        g.closePath();
      };
      body();
      const gr = g.createLinearGradient(-RX, 0, RX, 0);
      gr.addColorStop(0, '#f4dcaa'); gr.addColorStop(0.3, '#ebc88a'); gr.addColorStop(0.7, '#d5a868'); gr.addColorStop(1, '#a87b46');
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      const gv = g.createLinearGradient(0, 60, 0, 190);
      gv.addColorStop(0, 'rgba(90,55,25,0)'); gv.addColorStop(1, 'rgba(90,55,25,0.38)');
      g.fillStyle = gv; g.fillRect(-RX, 0, RX * 2, 200);
      // たてのすじ（型おしもよう）
      for (let i = -16; i <= 16; i++) {
        const u = i / 16.5;
        const xr = Math.sin(u * Math.PI / 2) * RX, xf = Math.sin(u * Math.PI / 2) * 108;
        const yr = Math.sqrt(Math.max(0, 1 - (xr / RX) ** 2)) * RY;
        g.strokeStyle = 'rgba(255,240,210,0.35)'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(xr - 1.5, yr + 12); g.bezierCurveTo(xr * 1.0 - 1.5, yr + 60, xf * 1.15 - 1.5, 140, xf - 1.5, 164); g.stroke();
        g.strokeStyle = 'rgba(110,70,30,0.22)'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(xr + 1.5, yr + 12); g.bezierCurveTo(xr * 1.0 + 1.5, yr + 60, xf * 1.15 + 1.5, 140, xf + 1.5, 164); g.stroke();
      }
      // つやの帯
      const gs = g.createLinearGradient(-RX * 0.8, 0, -RX * 0.3, 0);
      gs.addColorStop(0, 'rgba(255,255,255,0)'); gs.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gs.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gs; g.fillRect(-RX, 20, RX, 120);
      g.restore();
      // 手前のふち
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(90,60,30,0.35)'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(0, 7, RX - 1, RY, 0, 0.05, Math.PI - 0.05); g.stroke();
      g.strokeStyle = '#f6eedf'; g.lineWidth = 12;
      g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, Math.PI); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(0, -2, RX, RY, 0, Math.PI * 0.55, Math.PI * 0.97); g.stroke();
      g.strokeStyle = 'rgba(160,140,110,0.5)'; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(0, -4, RX - 7, RY - 5, 0, 0.02, Math.PI - 0.02); g.stroke();
    });
  }
  P.drawBowlBack = function (g, x, y) {
    D6.drawSprite(g, P.bowlShadow, x, y);
    D6.drawSprite(g, P.bowlInner, x, y);
  };
  P.drawBowlFront = function (g, x, y) { D6.drawSprite(g, P.bowlFront, x, y); };

  // ---------- こむぎこの袋（クラフト紙） ----------
  function buildSack(K) {
    const w = 156, h = 206;
    P.sack = D6.sprite(-w / 2 - 14, -h / 2 - 26, w / 2 + 14, h / 2 + 12, K, (g) => {
      // 紙袋の形（口はくしゃっと開いている）
      const top = [];
      for (let i = 0; i <= 12; i++) top.push([-w / 2 + (w * i) / 12, -h / 2 + (i % 2 ? 4 : -4) + D6.rnd(-3, 3)]);
      const body = [[-w / 2 + 2, -h / 2 + 2], [-w / 2 - 4, -h * 0.1], [-w / 2 + 1, h / 2 - 8], [-w / 2 + 12, h / 2], [w / 2 - 12, h / 2], [w / 2 - 1, h / 2 - 8], [w / 2 + 4, -h * 0.1], [w / 2 - 2, -h / 2 + 2]];
      const pts = D6.spline(body, false, 6).concat(top.slice().reverse());
      D6.path(g, pts);
      const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0);
      gr.addColorStop(0, '#ecd3a6'); gr.addColorStop(0.18, '#e0c08c'); gr.addColorStop(0.22, '#cfa874');
      gr.addColorStop(0.78, '#c9a06a'); gr.addColorStop(0.82, '#b58a55'); gr.addColorStop(1, '#9c7444');
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      // 紙のしわ
      for (let i = 0; i < 34; i++) {
        const x = D6.rnd(-w / 2, w / 2), y = D6.rnd(-h / 2, h / 2), l = D6.rnd(12, 46);
        g.strokeStyle = D6.r() < 0.5 ? 'rgba(255,245,220,0.4)' : 'rgba(110,75,40,0.2)'; g.lineWidth = D6.rnd(1, 2.4);
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + D6.rnd(-10, 10), y + l / 2, x + D6.rnd(-8, 8), y + l); g.stroke();
      }
      const dots = new D6.Dots();
      for (let i = 0; i < 1200; i++) dots.add(D6.r() < 0.5 ? 'rgb(160,120,70)' : 'rgb(245,225,190)', 0.22, D6.rnd(-w / 2, w / 2), D6.rnd(-h / 2, h / 2), D6.rnd(0.4, 1.2), D6.rnd(0.4, 1), 0);
      dots.flush(g);
      // 折りしろ（まち）の線
      g.strokeStyle = 'rgba(110,75,40,0.35)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-w * 0.3, -h / 2); g.lineTo(-w * 0.31, h / 2); g.moveTo(w * 0.3, -h / 2); g.lineTo(w * 0.31, h / 2); g.stroke();
      // 麦の絵（茶色のインク）
      g.strokeStyle = 'rgba(120,70,30,0.75)'; g.fillStyle = 'rgba(150,95,40,0.85)'; g.lineWidth = 2.2; g.lineCap = 'round';
      for (const [ox, rot] of [[-12, -0.18], [12, 0.18], [0, 0]]) {
        g.save(); g.translate(ox, h * 0.3); g.rotate(rot);
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(2, -40, 0, -78); g.stroke();
        for (let k = 0; k < 6; k++) {
          const yy = -44 - k * 7;
          g.beginPath(); g.ellipse(-4, yy, 3, 6, -0.5, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.ellipse(4, yy - 3, 3, 6, 0.5, 0, Math.PI * 2); g.fill();
        }
        g.beginPath(); g.ellipse(0, -88, 2.6, 6, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      // 粉のよごれ
      for (let i = 0; i < 7; i++) {
        const gs = g.createRadialGradient(0, 0, 0, 0, 0, 20);
        gs.addColorStop(0, 'rgba(255,255,255,0.5)'); gs.addColorStop(1, 'rgba(255,255,255,0)');
        g.save(); g.translate(D6.rnd(-w / 2, w / 2), D6.rnd(-h / 2, -h / 4)); g.scale(1, 0.6); g.fillStyle = gs; g.fillRect(-20, -20, 40, 40); g.restore();
      }
      g.restore();
      // 口の中の粉
      g.fillStyle = '#8a6236';
      g.beginPath(); g.ellipse(0, -h / 2 + 2, w / 2 - 2, 12, 0, 0, Math.PI * 2); g.fill();
      const gf = g.createRadialGradient(-16, -h / 2 - 6, 2, 0, -h / 2 + 2, w / 2);
      gf.addColorStop(0, '#ffffff'); gf.addColorStop(1, '#e6e0d3');
      g.fillStyle = gf;
      g.beginPath(); g.ellipse(0, -h / 2 + 1, w / 2 - 9, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(-30, -h / 2); g.quadraticCurveTo(0, -h / 2 - 20, 30, -h / 2); g.fill();
      // 口のふち（くしゃっと）
      g.strokeStyle = '#ecd6ad'; g.lineWidth = 3.5; g.lineJoin = 'round';
      g.beginPath(); top.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + 6) : g.moveTo(p[0], p[1] + 6))); g.stroke();
    });
    P.sackOpen = [0, -h / 2 + 2];
  }

  // ---------- 牛乳びん ----------
  function bottleShape(g) {
    // 首の長い太いびん（中心原点・高さ 176）
    g.beginPath();
    g.moveTo(-18, -88);
    g.lineTo(18, -88);
    g.quadraticCurveTo(21, -86, 20, -80);
    g.bezierCurveTo(18, -60, 36, -40, 37, -18);
    g.lineTo(37, 74);
    g.quadraticCurveTo(37, 88, 22, 88);
    g.lineTo(-22, 88);
    g.quadraticCurveTo(-37, 88, -37, 74);
    g.lineTo(-37, -18);
    g.bezierCurveTo(-36, -40, -18, -60, -20, -80);
    g.quadraticCurveTo(-21, -86, -18, -88);
    g.closePath();
  }
  P.bottleShape = bottleShape;
  function buildBottle(K) {
    // ガラスのつや（牛乳の上に重ねる）
    P.bottleGlass = D6.sprite(-46, -98, 46, 98, K, (g) => {
      bottleShape(g);
      g.fillStyle = 'rgba(220,240,245,0.12)'; g.fill();
      g.save(); g.clip();
      const gr = g.createLinearGradient(-37, 0, 37, 0);
      gr.addColorStop(0, 'rgba(150,180,190,0.35)'); gr.addColorStop(0.12, 'rgba(255,255,255,0.0)');
      gr.addColorStop(0.2, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.0)');
      gr.addColorStop(0.8, 'rgba(255,255,255,0)'); gr.addColorStop(0.9, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(120,150,160,0.4)');
      g.fillStyle = gr; g.fillRect(-40, -92, 80, 184);
      g.restore();
      g.strokeStyle = 'rgba(150,175,185,0.75)'; g.lineWidth = 2.2; bottleShape(g); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1; bottleShape(g); g.stroke();
      // 口のあつみ
      g.fillStyle = 'rgba(200,225,230,0.8)';
      g.beginPath(); g.ellipse(0, -87, 20, 4.5, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(0, -87, 20, 4.5, 0, Math.PI, TAU); g.stroke();
      // 底のあつみ
      g.fillStyle = 'rgba(170,200,205,0.35)';
      g.beginPath(); g.ellipse(0, 82, 34, 7, 0, 0, TAU); g.fill();
    });
  }
  // fill: 0..1, ang: 傾き(rad)
  P.drawBottle = function (g, x, y, ang, fill) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(1.35, 1.35);
    // 牛乳
    if (fill > 0.001) {
      g.save();
      bottleShape(g); g.clip();
      g.rotate(-ang); // 液面は水平
      // 傾くと口側に寄る：水平線の高さを近似
      const top = D6.lerp(95, -95, fill) * (1 - Math.min(0.6, Math.abs(Math.sin(ang)) * 0.55));
      const lv = D6.lerp(top, -Math.abs(Math.sin(ang)) * 30 + (1 - fill) * 60, Math.min(1, Math.abs(Math.sin(ang))));
      const gm = g.createLinearGradient(-60, 0, 60, 0);
      gm.addColorStop(0, '#fbfaf5'); gm.addColorStop(0.6, '#f2efe6'); gm.addColorStop(1, '#d8d4ca');
      g.fillStyle = gm;
      g.fillRect(-140, lv, 280, 280);
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.fillRect(-140, lv, 280, 2);
      g.restore();
    }
    D6.drawSprite(g, P.bottleGlass, 0, 0);
    g.restore();
  };

  // ---------- バター ----------
  function buildButter(K) {
    P.butter = D6.sprite(-34, -26, 34, 20, K, (g) => {
      // 直方体（上面・前面・右面）
      g.fillStyle = '#f3d77e';
      g.beginPath(); g.moveTo(-28, -8); g.lineTo(10, -8); g.lineTo(10, 14); g.lineTo(-28, 14); g.closePath(); g.fill();
      g.fillStyle = '#d9b75a';
      g.beginPath(); g.moveTo(10, -8); g.lineTo(26, -20); g.lineTo(26, 2); g.lineTo(10, 14); g.closePath(); g.fill();
      g.fillStyle = '#fdeeaa';
      g.beginPath(); g.moveTo(-28, -8); g.lineTo(-12, -20); g.lineTo(26, -20); g.lineTo(10, -8); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(-26, -8); g.lineTo(9, -8); g.stroke();
    });
  }

  // ---------- あわだて器 ----------
  // tip: 液面にふれている点（設計座標）、grip: 持ち手の向かう点、depth: 沈み具合 0..1
  P.drawWhisk = function (g, tx, ty, gx, gy, t, surf, wet = 0) {
    const dx = gx - tx, dy = gy - ty, L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const neck = 165;
    const Nx = tx + ux * neck, Ny = ty + uy * neck;
    // 液面の波紋
    g.save();
    g.strokeStyle = 'rgba(255,255,240,0.6)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(tx, ty, 34, 11, 0, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(150,110,40,0.22)'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(tx + 1, ty + 3, 30, 9, 0, 0.2, Math.PI - 0.2); g.stroke();
    g.restore();
    // ワイヤー
    const wires = 9;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < wires; i++) {
        const u = (i / (wires - 1)) * 2 - 1;
        const front = Math.cos(u * Math.PI / 2) > 0.7 ? 1 : 0;
        if ((pass === 0) === !!front) continue;
        const spread = 46 * u;
        const ax = tx + nx * spread * 0.85, ay = ty + ny * spread * 0.85 * 0.5 + 2;
        const cx = tx + ux * neck * 0.45 + nx * spread * 1.25, cy = ty + uy * neck * 0.45 + ny * spread * 1.25;
        g.strokeStyle = '#8f969c'; g.lineWidth = 3.2;
        g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(cx, cy, Nx, Ny); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(ax - 1, ay - 1); g.quadraticCurveTo(cx - 1, cy - 1, Nx - 1, Ny - 1); g.stroke();
        if (wet > 0) { // 生地がついている
          g.strokeStyle = 'rgba(246,222,150,' + (0.55 * wet).toFixed(2) + ')'; g.lineWidth = 4.5;
          g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(D6.lerp(ax, cx, 0.4), D6.lerp(ay, cy, 0.4), D6.lerp(ax, Nx, 0.35), D6.lerp(ay, Ny, 0.35)); g.stroke();
        }
      }
    }
    // 金具
    g.save();
    g.translate(Nx, Ny); g.rotate(Math.atan2(uy, ux));
    const gm = g.createLinearGradient(0, -9, 0, 9);
    gm.addColorStop(0, '#e9eef0'); gm.addColorStop(0.4, '#aab2b8'); gm.addColorStop(1, '#5d656b');
    g.fillStyle = gm;
    g.beginPath(); g.moveTo(-4, -7); g.lineTo(34, -9); g.lineTo(34, 9); g.lineTo(-4, 7); g.closePath(); g.fill();
    // 木の持ち手
    const gw = g.createLinearGradient(0, -13, 0, 13);
    gw.addColorStop(0, '#e1b57e'); gw.addColorStop(0.45, '#bf8a52'); gw.addColorStop(1, '#7c5530');
    g.fillStyle = gw;
    g.beginPath(); g.moveTo(32, -10); g.quadraticCurveTo(120, -14, 460, -16); g.lineTo(460, 16); g.quadraticCurveTo(120, 14, 32, 10); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,240,210,0.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(40, -6); g.lineTo(460, -9); g.stroke();
    g.strokeStyle = 'rgba(90,55,25,0.3)'; g.lineWidth = 1;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(60 + i * 40, 4 - i); g.lineTo(460, 6 + i * 2); g.stroke(); }
    g.restore();
  };

  // ---------- フライパン（鉄） ----------
  function buildPan(K) {
    const RX = P.PAN.rx, RY = P.PAN.ry, W = P.PAN.wall;
    P.panInner = D6.sprite(-RX - 10, -RY - 10, RX + 10, RY + 30, K, (g) => {
      g.save();
      g.beginPath(); g.ellipse(0, 0, RX - 4, RY - 2, 0, 0, TAU); g.clip();
      const gr = g.createLinearGradient(0, -RY, 0, RY);
      gr.addColorStop(0, '#1c1c1f'); gr.addColorStop(0.5, '#2d2d31'); gr.addColorStop(1, '#3a3a3f');
      g.fillStyle = gr; g.fillRect(-RX, -RY, RX * 2, RY * 2);
      // 底
      const gf = g.createRadialGradient(-RX * 0.2, 14, 10, 0, 18, RX);
      gf.addColorStop(0, '#45454b'); gf.addColorStop(1, '#2a2a2e');
      g.fillStyle = gf; g.beginPath(); g.ellipse(0, 18, RX - 18, RY - 10, 0, 0, TAU); g.fill();
      // 鉄のざらざら
      const dots = new D6.Dots();
      for (let i = 0; i < 1500; i++) dots.add(r() < 0.5 ? 'rgb(70,70,76)' : 'rgb(20,20,22)', 0.35, rnd(-RX, RX), rnd(-RY, RY), rnd(0.5, 1.4), rnd(0.4, 1), 0);
      dots.flush(g);
      // 奥の壁のつや
      const gs = g.createRadialGradient(RX * 0.15, -RY * 0.7, 0, RX * 0.15, -RY * 0.7, RX * 0.6);
      gs.addColorStop(0, 'rgba(200,215,230,0.35)'); gs.addColorStop(1, 'rgba(200,215,230,0)');
      g.fillStyle = gs; g.beginPath(); g.ellipse(RX * 0.15, -RY * 0.72, RX * 0.6, RY * 0.18, 0, 0, TAU); g.fill();
      g.restore();
      g.strokeStyle = '#3c3c42'; g.lineWidth = 7;
      g.beginPath(); g.ellipse(0, 0, RX, RY, 0, Math.PI, TAU); g.stroke();
      g.strokeStyle = 'rgba(230,235,240,0.55)'; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(0, -3, RX, RY, 0, Math.PI * 1.08, Math.PI * 1.7); g.stroke();
    });
    P.panFront = D6.sprite(-RX - 70, -10, RX + 70, RY + W + 30, K, (g) => {
      // 左右の輪の取っ手
      for (const side of [-1, 1]) {
        g.save();
        g.translate(side * (RX - 4), 12);
        g.scale(side, 1);
        const hg = g.createLinearGradient(0, -12, 0, 16);
        hg.addColorStop(0, '#55555c'); hg.addColorStop(0.4, '#2a2a2f'); hg.addColorStop(1, '#121214');
        g.fillStyle = hg;
        g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(52, -14, 52, 4); g.quadraticCurveTo(52, 20, 0, 15); g.closePath(); g.fill();
        g.fillStyle = '#0e0e10';
        g.beginPath(); g.ellipse(28, 3, 13, 5.5, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(220,225,230,0.4)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(4, -8); g.quadraticCurveTo(46, -11, 49, 0); g.stroke();
        g.restore();
      }
      // 外がわの壁
      g.beginPath();
      g.moveTo(-RX, 0);
      g.lineTo(-RX + 10, W);
      g.ellipse(0, W, RX - 10, RY - 4, 0, Math.PI, 0, true);
      g.lineTo(RX, 0);
      g.ellipse(0, 0, RX, RY, 0, 0, Math.PI, false);
      g.closePath();
      const gw = g.createLinearGradient(-RX, 0, RX, 0);
      gw.addColorStop(0, '#4a4a50'); gw.addColorStop(0.25, '#36363b'); gw.addColorStop(0.7, '#242428'); gw.addColorStop(1, '#161618');
      g.fillStyle = gw; g.fill();
      g.save(); g.clip();
      const gv = g.createLinearGradient(0, RY, 0, RY + W);
      gv.addColorStop(0, 'rgba(255,255,255,0.06)'); gv.addColorStop(1, 'rgba(0,0,0,0.3)');
      g.fillStyle = gv; g.fillRect(-RX, 0, RX * 2, RY + W + 10);
      const dots = new D6.Dots();
      for (let i = 0; i < 900; i++) dots.add(r() < 0.5 ? 'rgb(80,80,86)' : 'rgb(10,10,12)', 0.3, rnd(-RX, RX), rnd(0, RY + W), rnd(0.5, 1.3), rnd(0.4, 1), 0);
      dots.flush(g);
      g.restore();
      // ふち
      g.strokeStyle = '#46464c'; g.lineWidth = 7;
      g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, Math.PI); g.stroke();
      g.strokeStyle = 'rgba(235,240,245,0.6)'; g.lineWidth = 1.8;
      g.beginPath(); g.ellipse(0, -3, RX, RY, 0, Math.PI * 0.55, Math.PI * 0.95); g.stroke();
    });
  }
  P.drawPanBack = function (g, x, y) { D6.drawSprite(g, P.panInner, x, y); };
  P.drawPanFront = function (g, x, y) { D6.drawSprite(g, P.panFront, x, y); };

  // ---------- かまど（石） ----------
  function stoneSprite(w, h, seed, tone) {
    D6.seed(seed);
    const ctrl = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const k = rnd(0.82, 1.08);
      ctrl.push([Math.cos(a) * w * 0.5 * k, -h * 0.5 + Math.sin(a) * h * 0.5 * k * (Math.sin(a) > 0 ? 0.85 : 1)]);
    }
    const pts = D6.spline(ctrl, true, 6);
    const base = D6.mix('#8f8b84', '#b9b2a6', tone);
    return D6.sprite(-w * 0.62, -h * 1.1, w * 0.62, h * 0.15, P.K, (g) => {
      D6.path(g, pts);
      const gr = g.createRadialGradient(-w * 0.2, -h * 0.75, 2, 0, -h * 0.45, w * 0.7);
      gr.addColorStop(0, D6.rgba(D6.shade(base, 0.35))); gr.addColorStop(0.55, D6.rgba(base)); gr.addColorStop(1, D6.rgba(D6.shade(base, -0.45)));
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      const dots = new D6.Dots();
      for (let i = 0; i < w * h * 0.25; i++) {
        const c = r() < 0.4 ? D6.shade(base, -0.35) : r() < 0.7 ? D6.shade(base, 0.3) : '#e9e4d8';
        dots.add(D6.qcol(c, 10), 0.4, rnd(-w / 2, w / 2), rnd(-h, 0), rnd(0.5, 1.6), rnd(0.4, 1.2), 0);
      }
      dots.flush(g);
      // こけ
      if (r() < 0.6) {
        for (let i = 0; i < 40; i++) {
          g.fillStyle = D6.rgba(D6.mix('#6c8a3a', '#9bb556', r()), 0.5);
          g.beginPath(); g.arc(rnd(-w * 0.4, w * 0.1), -h * rnd(0.6, 0.95), rnd(1, 3), 0, TAU); g.fill();
        }
      }
      // すす
      const gs = g.createLinearGradient(0, -h * 0.2, 0, -h);
      gs.addColorStop(0, 'rgba(40,30,25,0)'); gs.addColorStop(1, 'rgba(40,30,25,0)');
      g.fillStyle = gs; g.fillRect(-w, -h, w * 2, h);
      g.restore();
    });
  }
  function buildHearth(K) {
    const st = [];
    const cx = 0, cy = 108, rx = 222, ry = 62;
    D6.seed(777);
    const angs = [];
    for (let i = 0; i < 13; i++) angs.push((i / 13) * TAU + 0.1);
    for (const a of angs) {
      const s = Math.sin(a);
      if (Math.abs(a % TAU - Math.PI / 2) < 0.32) continue; // 火の口
      const w = rnd(60, 82) * (s > 0 ? 1.05 : 0.9), h = rnd(46, 58) * (s > 0 ? 1 : 0.9);
      st.push({ x: cx + Math.cos(a) * rx, y: cy + s * ry, front: s > 0.15, spr: stoneSprite(w, h, 900 + Math.floor(a * 100), r()) });
    }
    st.sort((p, q) => p.y - q.y);
    P.stones = st;
    // 薪
    P.logs = D6.sprite(-110, -40, 110, 40, K, (g) => {
      const log = (x0, y0, x1, y1, w) => {
        const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
        g.save(); g.translate(x0, y0); g.rotate(a);
        const gr = g.createLinearGradient(0, -w, 0, w);
        gr.addColorStop(0, '#9a7650'); gr.addColorStop(0.5, '#6a4b30'); gr.addColorStop(1, '#3b2a1c');
        g.fillStyle = gr; g.fillRect(0, -w, L, w * 2);
        g.strokeStyle = 'rgba(40,25,15,0.5)'; g.lineWidth = 1;
        for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rnd(0, L * 0.3), rnd(-w, w)); g.lineTo(rnd(L * 0.5, L), rnd(-w, w)); g.stroke(); }
        // 切り口
        g.fillStyle = '#c9a676';
        g.beginPath(); g.ellipse(L, 0, w * 0.45, w, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(120,80,40,0.6)';
        for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(L, 0, w * 0.45 * k / 4, w * k / 4, 0, 0, TAU); g.stroke(); }
        // 焦げ
        g.fillStyle = 'rgba(25,18,14,0.85)'; g.fillRect(0, -w, L * 0.35, w * 2);
        g.restore();
      };
      log(-20, -18, -96, 22, 11);
      log(20, -18, 96, 24, 12);
      log(0, -22, 8, 30, 10);
    });
  }
  P.drawStones = function (g, x, y, front) {
    for (const s of P.stones) if (s.front === front) D6.drawSprite(g, s.spr, x + s.x, y + s.y);
  };

  // ---------- 火 ----------
  // heat: 0..1.5
  P.drawFire = function (g, x, y, t, heat) {
    if (heat <= 0.01) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    // 地面と鍋底の照り返し
    g.globalAlpha = Math.min(1, 0.35 + heat * 0.35) * (0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3));
    g.drawImage(P.glowDot, x - 220, y + 40, 440, 150);
    g.globalAlpha = 1;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5;
      const fx = x + u * 150;
      const fl = (48 + 40 * heat) * (1 - Math.abs(u) * 1.1) * (0.75 + 0.35 * D6.n1(t * 3.1 + i * 7.7, i));
      if (fl < 6) continue;
      const fw = 15 + 8 * heat;
      const sway = D6.n1(t * 2.3 + i * 3.1, i + 3) * 9;
      const by = y + 132 - Math.abs(u) * 18;
      const gr = g.createLinearGradient(0, by, 0, by - fl);
      gr.addColorStop(0, 'rgba(255,240,170,0.95)'); gr.addColorStop(0.35, 'rgba(255,170,50,0.8)');
      gr.addColorStop(0.75, 'rgba(240,90,20,0.45)'); gr.addColorStop(1, 'rgba(200,40,10,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(fx - fw / 2, by);
      g.quadraticCurveTo(fx - fw * 0.6 + sway * 0.3, by - fl * 0.5, fx + sway, by - fl);
      g.quadraticCurveTo(fx + fw * 0.6 + sway * 0.3, by - fl * 0.5, fx + fw / 2, by);
      g.closePath(); g.fill();
    }
    // おき火
    g.globalAlpha = 0.7 + 0.3 * Math.sin(t * 4);
    g.drawImage(P.glowDot, x - 70, y + 112, 140, 40);
    g.restore();
  };

  // ---------- 葉っぱのお皿（ほおの葉） ----------
  function leafPaint(g, L, W) {
    const pts = [];
    const N = 40;
    for (let i = 0; i <= N; i++) { const t = i / N; pts.push([-L / 2 + L * t, -Math.sin(Math.PI * Math.pow(t, 0.8)) * W / 2]); }
    for (let i = N; i >= 0; i--) { const t = i / N; pts.push([-L / 2 + L * t, Math.sin(Math.PI * Math.pow(t, 0.8)) * W / 2]); }
    D6.shadow(g, 6, 8, L * 0.55, W * 0.45, 0.3);
    D6.path(g, pts);
    const gr = g.createLinearGradient(0, -W / 2, 0, W / 2);
    gr.addColorStop(0, '#9fc457'); gr.addColorStop(0.5, '#7aa63f'); gr.addColorStop(1, '#5c8a2e');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    g.strokeStyle = 'rgba(225,240,170,0.75)'; g.lineWidth = Math.max(1.2, W * 0.03);
    g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); g.stroke();
    g.lineWidth = Math.max(0.6, W * 0.012);
    for (let i = 1; i < 12; i++) {
      const x = -L / 2 + (L * i) / 12;
      g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + L * 0.04, -W * 0.2, x + L * 0.09, -W * 0.5); g.stroke();
      g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + L * 0.04, W * 0.2, x + L * 0.09, W * 0.5); g.stroke();
    }
    const gs = g.createRadialGradient(-L * 0.2, -W * 0.25, 0, -L * 0.2, -W * 0.25, L * 0.4);
    gs.addColorStop(0, 'rgba(255,255,230,0.35)'); gs.addColorStop(1, 'rgba(255,255,230,0)');
    g.fillStyle = gs; g.fillRect(-L, -W, L * 2, W * 2);
    g.restore();
    // 葉柄
    g.strokeStyle = '#6b8a35'; g.lineWidth = Math.max(1.5, W * 0.04); g.lineCap = 'round';
    g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(-L / 2 - L * 0.08, W * 0.03); g.stroke();
  }
  function buildLeaves(K) {
    // 手前に置く大きな葉（遠近で縦をつぶす）
    P.bigLeaf = D6.sprite(-200, -70, 200, 80, K, (g) => { g.scale(1, 0.42); g.rotate(-0.08); leafPaint(g, 380, 150); });
    P.smallLeaf = D6.sprite(-80, -30, 80, 34, K, (g) => { g.scale(1, 0.42); g.rotate(0.1); leafPaint(g, 140, 62); });
  }

  // ---------- ミトン ----------
  function buildMitt(K) {
    P.mitt = D6.sprite(-60, -80, 60, 140, K, (g) => {
      // 袖（ニット）
      const sg = g.createLinearGradient(-40, 0, 40, 0);
      sg.addColorStop(0, '#f7b6c2'); sg.addColorStop(0.5, '#f29fb0'); sg.addColorStop(1, '#d97d92');
      g.fillStyle = sg;
      g.beginPath(); g.moveTo(-30, 40); g.lineTo(30, 40); g.lineTo(40, 140); g.lineTo(-40, 140); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(160,70,90,0.35)'; g.lineWidth = 1.5;
      for (let x = -36; x <= 36; x += 6) { g.beginPath(); g.moveTo(x * 0.85, 44); g.lineTo(x, 140); g.stroke(); }
      // ミトン本体（赤いキルト）
      const body = new Path2D();
      body.moveTo(-30, 50);
      body.bezierCurveTo(-34, 10, -36, -50, -8, -62);
      body.bezierCurveTo(18, -70, 34, -40, 32, 0);
      body.bezierCurveTo(44, -8, 56, 4, 48, 18);
      body.bezierCurveTo(40, 30, 34, 38, 30, 50);
      body.closePath();
      const mg = g.createRadialGradient(-12, -30, 4, 0, 0, 70);
      mg.addColorStop(0, '#f0645a'); mg.addColorStop(0.6, '#d8403a'); mg.addColorStop(1, '#9e2424');
      g.fillStyle = mg; g.fill(body);
      g.save(); g.clip(body);
      g.strokeStyle = 'rgba(255,220,210,0.35)'; g.lineWidth = 1.2; g.setLineDash([4, 3]);
      for (let k = -80; k < 80; k += 14) { g.beginPath(); g.moveTo(k - 40, -70); g.lineTo(k + 60, 60); g.stroke(); g.beginPath(); g.moveTo(k + 60, -70); g.lineTo(k - 40, 60); g.stroke(); }
      g.setLineDash([]);
      g.restore();
      g.fillStyle = '#f5efe4';
      g.beginPath(); g.roundRect ? g.roundRect(-34, 40, 68, 16, 6) : g.rect(-34, 40, 68, 16); g.fill();
    });
  }
})();
