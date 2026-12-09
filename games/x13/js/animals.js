/* x13 ポンプでポン — どうぶつ（柴犬・ゴールデンレトリバーの子犬・アヒル）
   ぜんぶ 2D キャンバスにグラデーションで描く。単位はメートル（k = 1m あたりの画素） */
(function () {
  'use strict';
  const X = (window.X13 = window.X13 || {});
  const A = (X.animals = {});
  A.SCALE = 1.45; // 実物より少し大きく（見やすさのため）

  const DOGS = {
    shiba: {
      fur: '#d4843c',
      furLight: '#eba45c',
      furDark: '#a85f24',
      cream: '#f8eedf',
      creamShade: '#e6d6bf',
      ear: 'up',
      tail: 'curl'
    },
    golden: {
      fur: '#d9a252',
      furLight: '#f1c983',
      furDark: '#b07a30',
      cream: '#f6deaf',
      creamShade: '#e2c48e',
      ear: 'flop',
      tail: 'plume'
    }
  };

  function ell(g, x, y, rx, ry, rot) {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.0001, rx), Math.max(0.0001, ry), rot || 0, 0, X.TAU);
  }
  function radial(g, x, y, r, c0, c1, ox, oy) {
    const gr = g.createRadialGradient(x + (ox || 0) * r, y + (oy || 0) * r, r * 0.05, x, y, r);
    gr.addColorStop(0, c0);
    gr.addColorStop(1, c1);
    return gr;
  }

  /* 犬（正面・おすわり）
     o: {kind, t, blink(0..1), wag, mouth(0..1), tilt, perk, inRing, noLegs, stretch} */
  A.drawDog = function (g, sx, sy, k, o) {
    const C = DOGS[o.kind] || DOGS.shiba;
    const s = k * A.SCALE;
    g.save();
    g.translate(sx, sy);
    g.scale(s, s);
    if (o.stretch) g.scale(1 - o.stretch * 0.25, 1 + o.stretch * 0.3);
    if (o.lean) g.rotate(o.lean);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const lw = 1 / s; // 1px

    // しっぽ（うしろ）
    const wag = o.wag || 0;
    g.save();
    if (C.tail === 'curl') {
      g.translate(0.1, -0.2);
      g.rotate(Math.sin(wag) * 0.25);
      g.fillStyle = C.fur;
      ell(g, 0.03, -0.05, 0.055, 0.05, 0.3);
      g.fill();
      g.fillStyle = C.cream;
      ell(g, 0.035, -0.045, 0.028, 0.024, 0.3);
      g.fill();
      g.fillStyle = C.furLight;
      ell(g, 0.045, -0.075, 0.03, 0.016, 0.4);
      g.fill();
    } else {
      g.translate(0.08, -0.08);
      g.rotate(-0.9 + Math.sin(wag) * 0.5);
      g.fillStyle = C.furLight;
      ell(g, 0, -0.1, 0.035, 0.11, 0);
      g.fill();
      g.strokeStyle = C.fur;
      g.lineWidth = lw * 1.2;
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.moveTo(-0.02 + i * 0.01, -0.02);
        g.lineTo(-0.03 + i * 0.012, -0.19);
        g.stroke();
      }
    }
    g.restore();

    if (!o.inRing && !o.leap) {
      // うしろ足（ふともも）
      for (const sgn of [-1, 1]) {
        g.fillStyle = radial(g, sgn * 0.1, -0.075, 0.09, C.furLight, C.furDark, 0.3, -0.4);
        ell(g, sgn * 0.1, -0.075, 0.075, 0.07, 0);
        g.fill();
        g.fillStyle = C.cream;
        ell(g, sgn * 0.135, -0.012, 0.036, 0.017, 0);
        g.fill();
      }
    }

    // 胴
    const bodyG = g.createLinearGradient(-0.11, 0, 0.11, 0);
    bodyG.addColorStop(0, C.furDark);
    bodyG.addColorStop(0.55, C.fur);
    bodyG.addColorStop(1, C.furLight);
    g.fillStyle = bodyG;
    g.beginPath();
    g.moveTo(-0.105, -0.02);
    g.bezierCurveTo(-0.115, -0.15, -0.1, -0.26, -0.07, -0.33);
    g.lineTo(0.07, -0.33);
    g.bezierCurveTo(0.1, -0.26, 0.115, -0.15, 0.105, -0.02);
    g.closePath();
    g.fill();
    // 胸の白
    const chest = g.createLinearGradient(0, -0.32, 0, -0.04);
    chest.addColorStop(0, C.cream);
    chest.addColorStop(1, C.creamShade);
    g.fillStyle = chest;
    g.beginPath();
    g.moveTo(-0.05, -0.31);
    g.bezierCurveTo(-0.075, -0.22, -0.07, -0.1, -0.045, -0.04);
    g.lineTo(0.045, -0.04);
    g.bezierCurveTo(0.07, -0.1, 0.075, -0.22, 0.05, -0.31);
    g.closePath();
    g.fill();
    // 胸の毛並み
    g.strokeStyle = 'rgba(200,180,150,0.6)';
    g.lineWidth = lw * 1.1;
    for (let i = 0; i < 6; i++) {
      const yy = -0.27 + i * 0.035;
      g.beginPath();
      g.moveTo(-0.02, yy);
      g.quadraticCurveTo(0, yy + 0.012, 0.02, yy);
      g.stroke();
    }

    if (o.leap && !o.inRing) {
      // とびついているとき：うしろ足は後ろへ、まえ足は前へのばす
      for (const sgn of [-1, 1]) {
        g.fillStyle = C.furDark;
        ell(g, sgn * 0.07, -0.03, 0.04, 0.06, sgn * 0.5);
        g.fill();
        g.save();
        g.translate(sgn * 0.06, -0.24);
        g.rotate(sgn * 0.9);
        g.fillStyle = C.cream;
        X.scene.roundRect(g, -0.02, 0, 0.04, 0.15, 0.02);
        g.fill();
        g.fillStyle = '#fffaf2';
        ell(g, 0, 0.15, 0.026, 0.018, 0);
        g.fill();
        g.restore();
      }
    }
    if (!o.inRing && !o.noLegs && !o.leap) {
      // まえ足
      for (const sgn of [-1, 1]) {
        const lx = sgn * 0.045;
        const lg = g.createLinearGradient(lx - 0.022, 0, lx + 0.022, 0);
        lg.addColorStop(0, sgn < 0 ? C.furDark : C.creamShade);
        lg.addColorStop(0.5, C.cream);
        lg.addColorStop(1, sgn < 0 ? C.creamShade : C.fur);
        g.fillStyle = lg;
        X.scene.roundRect(g, lx - 0.021, -0.2, 0.042, 0.19, 0.02);
        g.fill();
        g.fillStyle = C.cream;
        ell(g, lx, -0.013, 0.029, 0.016, 0);
        g.fill();
        g.strokeStyle = 'rgba(150,120,90,0.5)';
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(lx - 0.008, -0.02);
        g.lineTo(lx - 0.008, -0.005);
        g.moveTo(lx + 0.008, -0.02);
        g.lineTo(lx + 0.008, -0.005);
        g.stroke();
      }
    }

    // 頭
    g.save();
    g.translate(0, -0.33);
    g.rotate(o.tilt || 0);
    g.translate(0, 0.33);
    drawDogHead(g, C, o, lw);
    g.restore();
    g.restore();
  };

  function drawDogHead(g, C, o, lw) {
    const perk = o.perk || 0;
    // 耳
    if (C.ear === 'up') {
      for (const sgn of [-1, 1]) {
        g.save();
        g.translate(sgn * 0.06, -0.465);
        g.rotate(sgn * (0.12 - perk * 0.12 + (o.leap ? 0.45 : 0)) + Math.sin((o.t || 0) * 0.7 + sgn) * 0.02);
        g.fillStyle = C.fur;
        g.beginPath();
        g.moveTo(-0.04, 0.02);
        g.quadraticCurveTo(-0.03, -0.06, sgn * 0.005, -0.1);
        g.quadraticCurveTo(0.035, -0.05, 0.04, 0.025);
        g.closePath();
        g.fill();
        g.fillStyle = C.furDark;
        g.beginPath();
        g.moveTo(sgn * 0.005, -0.1);
        g.quadraticCurveTo(sgn * 0.02, -0.06, sgn * 0.04, 0.02);
        g.lineTo(sgn * 0.03, 0.02);
        g.closePath();
        g.fill();
        g.fillStyle = '#f2d6c0';
        g.beginPath();
        g.moveTo(-0.022, 0.015);
        g.quadraticCurveTo(-0.016, -0.04, sgn * 0.004, -0.07);
        g.quadraticCurveTo(0.018, -0.035, 0.022, 0.018);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(255,250,240,0.8)';
        g.lineWidth = lw * 1.2;
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.moveTo(-0.012 + i * 0.012, 0.012);
          g.lineTo(-0.004 + i * 0.006, -0.03);
          g.stroke();
        }
        g.restore();
      }
    }
    // 頭の形
    const hg = g.createRadialGradient(0.03, -0.45, 0.01, 0, -0.4, 0.13);
    hg.addColorStop(0, C.furLight);
    hg.addColorStop(0.7, C.fur);
    hg.addColorStop(1, C.furDark);
    g.fillStyle = hg;
    g.beginPath();
    g.moveTo(0, -0.485);
    g.bezierCurveTo(0.075, -0.487, 0.105, -0.44, 0.107, -0.385);
    g.bezierCurveTo(0.11, -0.33, 0.06, -0.305, 0, -0.305);
    g.bezierCurveTo(-0.06, -0.305, -0.11, -0.33, -0.107, -0.385);
    g.bezierCurveTo(-0.105, -0.44, -0.075, -0.487, 0, -0.485);
    g.closePath();
    g.fill();
    // ほおの白（裏白）
    const cheek = C.cream;
    g.fillStyle = cheek;
    ell(g, -0.048, -0.352, 0.058, 0.043, 0.15);
    g.fill();
    ell(g, 0.048, -0.352, 0.058, 0.043, -0.15);
    g.fill();
    ell(g, 0, -0.33, 0.05, 0.03, 0);
    g.fill();
    // マズル
    const mz = g.createRadialGradient(0.01, -0.375, 0.005, 0, -0.365, 0.05);
    mz.addColorStop(0, '#fffaf2');
    mz.addColorStop(1, C.cream);
    g.fillStyle = mz;
    ell(g, 0, -0.365, 0.046, 0.036, 0);
    g.fill();
    // 眉の白い点（柴犬）
    if (o.kind !== 'golden') {
      g.fillStyle = C.cream;
      ell(g, -0.04, -0.445, 0.013, 0.008, 0.2);
      g.fill();
      ell(g, 0.04, -0.445, 0.013, 0.008, -0.2);
      g.fill();
    } else {
      // たれ耳
      for (const sgn of [-1, 1]) {
        g.save();
        g.translate(sgn * 0.085, -0.45);
        g.rotate(sgn * (0.25 - perk * 0.25) + Math.sin((o.t || 0) * 1.1 + sgn) * 0.03);
        const eg = g.createLinearGradient(0, 0, 0, 0.11);
        eg.addColorStop(0, C.fur);
        eg.addColorStop(1, C.furDark);
        g.fillStyle = eg;
        g.beginPath();
        g.moveTo(-0.02, 0);
        g.bezierCurveTo(sgn * 0.05, 0.005, sgn * 0.055, 0.08, sgn * 0.025, 0.11);
        g.bezierCurveTo(sgn * 0.0, 0.12, -sgn * 0.02, 0.06, -0.02, 0);
        g.closePath();
        g.fill();
        g.restore();
      }
    }
    // 目
    const blink = o.blink || 0;
    for (const sgn of [-1, 1]) {
      g.save();
      g.translate(sgn * 0.046, -0.414);
      g.rotate(-sgn * 0.22);
      g.scale(1, Math.max(0.08, 1 - blink));
      g.fillStyle = '#20130b';
      ell(g, 0, 0, 0.0165, 0.0125, 0);
      g.fill();
      g.fillStyle = 'rgba(70,40,20,0.9)';
      ell(g, 0.002, 0.003, 0.01, 0.007, 0);
      g.fill();
      g.fillStyle = '#ffffff';
      ell(g, 0.006, -0.004, 0.0045, 0.0042, 0);
      g.fill();
      g.restore();
    }
    // 鼻
    const ng = g.createRadialGradient(0.004, -0.392, 0.001, 0, -0.386, 0.022);
    ng.addColorStop(0, '#5a5550');
    ng.addColorStop(1, '#15110f');
    g.fillStyle = ng;
    g.beginPath();
    g.moveTo(-0.02, -0.392);
    g.quadraticCurveTo(0, -0.402, 0.02, -0.392);
    g.quadraticCurveTo(0.018, -0.374, 0, -0.372);
    g.quadraticCurveTo(-0.018, -0.374, -0.02, -0.392);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    ell(g, 0.006, -0.394, 0.006, 0.003, 0);
    g.fill();
    // 口
    const mo = o.mouth || 0;
    g.strokeStyle = '#3a2a22';
    g.lineWidth = lw * 1.4;
    g.beginPath();
    g.moveTo(0, -0.372);
    g.lineTo(0, -0.362);
    g.quadraticCurveTo(-0.012, -0.352 + mo * 0.004, -0.024, -0.36);
    g.moveTo(0, -0.362);
    g.quadraticCurveTo(0.012, -0.352 + mo * 0.004, 0.024, -0.36);
    g.stroke();
    if (mo > 0.05) {
      g.fillStyle = '#5b2b2b';
      ell(g, 0, -0.352, 0.018, 0.012 * mo + 0.002, 0);
      g.fill();
      g.fillStyle = '#ef8a95';
      ell(g, 0, -0.345 + mo * 0.01, 0.013, 0.016 * mo + 0.003, 0);
      g.fill();
      g.strokeStyle = 'rgba(190,80,95,0.8)';
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(0, -0.352);
      g.lineTo(0, -0.34 + mo * 0.012);
      g.stroke();
    }
  }

  /* 浮き輪のふちにかけた前足 */
  A.drawPaw = function (g, sx, sy, k, kind) {
    const C = DOGS[kind] || DOGS.shiba;
    const s = k * A.SCALE;
    g.save();
    g.translate(sx, sy);
    g.scale(s, s);
    g.fillStyle = 'rgba(40,30,20,0.18)';
    ell(g, 0.004, 0.012, 0.033, 0.014, 0);
    g.fill();
    const pg = g.createRadialGradient(0.008, -0.01, 0.002, 0, 0, 0.034);
    pg.addColorStop(0, '#fffaf0');
    pg.addColorStop(1, C.creamShade);
    g.fillStyle = pg;
    ell(g, 0, 0, 0.031, 0.019, 0);
    g.fill();
    g.strokeStyle = 'rgba(140,110,80,0.6)';
    g.lineWidth = 1 / s;
    g.beginPath();
    g.moveTo(-0.01, 0.002);
    g.lineTo(-0.008, 0.016);
    g.moveTo(0.01, 0.002);
    g.lineTo(0.008, 0.016);
    g.stroke();
    g.restore();
  };

  /* アヒル（横向き）。dir: 1=右向き, -1=左向き
     o: {pose:'stand'|'fly'|'sit', t, flap(phase), blink, bob} */
  A.drawDuck = function (g, sx, sy, k, o) {
    const s = k * A.SCALE;
    g.save();
    g.translate(sx, sy);
    g.scale(s * (o.dir || 1), s);
    const lw = 1 / s;
    const pose = o.pose || 'stand';
    const bob = o.bob || 0;
    const white = '#fbfaf4',
      shade = '#d8d4c6',
      bill = '#f5a623',
      billD = '#d9801a';
    const lift = pose === 'stand' ? 0.12 : pose === 'sit' ? 0.03 : 0.1;
    // 足
    if (pose === 'stand') {
      g.strokeStyle = '#f08c1c';
      g.lineWidth = lw * 2.2 + 0.012;
      g.beginPath();
      g.moveTo(-0.02, -0.12);
      g.lineTo(-0.025, -0.01);
      g.moveTo(0.03, -0.12);
      g.lineTo(0.035, -0.01);
      g.stroke();
      g.fillStyle = '#f39a2a';
      ell(g, -0.005, -0.006, 0.035, 0.01, 0);
      g.fill();
      ell(g, 0.055, -0.006, 0.035, 0.01, 0);
      g.fill();
    } else if (pose === 'fly') {
      g.strokeStyle = '#f08c1c';
      g.lineWidth = lw * 2 + 0.01;
      g.beginPath();
      g.moveTo(-0.08, -0.1);
      g.lineTo(-0.16, -0.08);
      g.stroke();
    }
    g.save();
    g.translate(0, -lift + bob * 0.01);
    // 体
    g.save();
    g.rotate(pose === 'fly' ? -0.05 : -0.32);
    const bg = g.createLinearGradient(0, -0.16, 0, 0.0);
    bg.addColorStop(0, white);
    bg.addColorStop(0.65, '#f1efe6');
    bg.addColorStop(1, shade);
    g.fillStyle = bg;
    g.beginPath();
    g.moveTo(0.13, -0.06);
    g.bezierCurveTo(0.15, -0.14, 0.04, -0.16, -0.06, -0.13);
    g.bezierCurveTo(-0.13, -0.11, -0.19, -0.12, -0.21, -0.15); // しっぽの先（上向き）
    g.bezierCurveTo(-0.2, -0.08, -0.17, -0.01, -0.08, 0.0);
    g.bezierCurveTo(0.02, 0.01, 0.12, 0.0, 0.13, -0.06);
    g.closePath();
    g.fill();
    // つばさ（たたんだ）
    if (pose !== 'fly') {
      const wg = g.createLinearGradient(0, -0.12, 0, -0.03);
      wg.addColorStop(0, '#ffffff');
      wg.addColorStop(1, '#e2dfd3');
      g.fillStyle = wg;
      g.beginPath();
      g.moveTo(0.07, -0.1);
      g.bezierCurveTo(0.02, -0.125, -0.1, -0.11, -0.16, -0.1);
      g.bezierCurveTo(-0.1, -0.06, 0.0, -0.035, 0.07, -0.1);
      g.fill();
      g.strokeStyle = 'rgba(170,165,150,0.7)';
      g.lineWidth = lw;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(-0.15 + i * 0.035, -0.098 + i * 0.006);
        g.quadraticCurveTo(-0.13 + i * 0.035, -0.08 + i * 0.006, -0.1 + i * 0.035, -0.072 + i * 0.006);
        g.stroke();
      }
    }
    g.restore();
    // 首と頭
    const hx = pose === 'fly' ? 0.17 : 0.11,
      hy = pose === 'fly' ? -0.13 : -0.27;
    g.fillStyle = white;
    g.beginPath();
    g.moveTo(0.04, -0.12);
    g.quadraticCurveTo(hx - 0.04, (hy - 0.12) / 2 - 0.02, hx - 0.03, hy + 0.02);
    g.lineTo(hx + 0.04, hy + 0.03);
    g.quadraticCurveTo(hx + 0.02, (hy - 0.06) / 2, 0.12, -0.07);
    g.closePath();
    g.fill();
    const hg = g.createRadialGradient(hx + 0.01, hy - 0.02, 0.005, hx, hy, 0.06);
    hg.addColorStop(0, '#ffffff');
    hg.addColorStop(1, '#e9e6db');
    g.fillStyle = hg;
    ell(g, hx, hy, 0.055, 0.05, 0);
    g.fill();
    // くちばし
    g.fillStyle = bill;
    g.beginPath();
    g.moveTo(hx + 0.035, hy - 0.005);
    g.quadraticCurveTo(hx + 0.09, hy - 0.012, hx + 0.112, hy + 0.012);
    g.quadraticCurveTo(hx + 0.08, hy + 0.03, hx + 0.035, hy + 0.022);
    g.closePath();
    g.fill();
    g.strokeStyle = billD;
    g.lineWidth = lw * 1.2;
    g.beginPath();
    g.moveTo(hx + 0.04, hy + 0.012);
    g.quadraticCurveTo(hx + 0.08, hy + 0.012, hx + 0.108, hy + 0.014);
    g.stroke();
    g.fillStyle = billD;
    ell(g, hx + 0.07, hy - 0.002, 0.005, 0.002, 0);
    g.fill();
    // 目
    g.fillStyle = '#1a1a1e';
    ell(g, hx + 0.018, hy - 0.012, 0.009, Math.max(0.001, 0.009 * (1 - (o.blink || 0))), 0);
    g.fill();
    g.fillStyle = '#fff';
    ell(g, hx + 0.021, hy - 0.015, 0.003, 0.003, 0);
    g.fill();
    // 飛ぶときのつばさ
    if (pose === 'fly') {
      const fl = Math.sin(o.flap || 0);
      for (const back of [1, 0]) {
        g.save();
        g.translate(-0.01 + back * 0.02, -0.1);
        g.scale(1, fl * (back ? 0.8 : 1));
        g.fillStyle = back ? '#dedad0' : '#ffffff';
        g.beginPath();
        g.moveTo(0.06, 0);
        g.bezierCurveTo(0.04, -0.12, -0.08, -0.22, -0.2, -0.24);
        g.bezierCurveTo(-0.14, -0.15, -0.1, -0.06, -0.08, 0);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(160,155,140,0.6)';
        g.lineWidth = lw;
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          g.moveTo(-0.07 - i * 0.03, -0.02 - i * 0.02);
          g.lineTo(-0.12 - i * 0.03, -0.12 - i * 0.03);
          g.stroke();
        }
        g.restore();
      }
    }
    g.restore();
    g.restore();
  };
})();
