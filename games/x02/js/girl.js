/* ひと蹴りキックボード — キックボードの女の子（プレイヤー） */
'use strict';
(function () {
  const KB = window.KB;
  const { M, C, V } = KB;
  const G = (KB.Girl = {});

  const THIGH = 54;
  const SHIN = 52;
  const UPPER = 31;
  const FORE = 30;
  const KIMP = 0.48; // 1回の蹴りでどれだけ速くなるか（vref比）

  // 足の位置（ボードの座標：x前、y上がマイナス）
  const REST = [-26, -38];
  const PLANT = [4, -9];
  const PUSH_END = [-62, -9];

  G.reset = function (x) {
    G.x = x;
    G.v = 0;
    G.dist = 0;
    G.kick = null;
    G.queue = 0;
    G.qStrength = 1;
    G.tapTimes = [];
    G.t = 0;
    G.blinkT = 2;
    G.blink = 0;
    G.joy = 0;
    G.wonder = 0;
    G.look = [1, 0];
    G.foot = REST.slice();
    G.footAng = 0;
    G.dip = 0;
    G.lean = 0.1;
    G.events = [];
    G.hair = null;
    G.skirt = 0;
    G.shade = 0;
    G.lastJoint = Math.floor(x / 44);
  };

  // 蹴る（タップ・スワイプ・自動）
  G.requestKick = function (strength, auto) {
    const now = G.t;
    if (!auto) {
      G.tapTimes.push(now);
      while (G.tapTimes.length && now - G.tapTimes[0] > 1.6) G.tapTimes.shift();
    }
    if (G.kick && G.kick.p < 0.62) {
      G.queue = 1;
      G.qStrength = Math.max(G.qStrength, strength);
      G.qAuto = auto;
      return;
    }
    startKick(strength, auto);
  };

  function startKick(strength, auto) {
    const rate = G.tapTimes.length / 1.6;
    const dur = auto ? 0.6 : M.clamp(0.62 - 0.11 * rate, 0.22, 0.6);
    G.kick = { p: 0, dur, s: strength, auto, from: G.foot.slice(), fromAng: G.footAng, planted: false };
  }

  function lerp2(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  function bez2(a, c, b, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  }

  G.update = function (dt, st) {
    G.t += dt;
    const vref = C.vref(G.x);
    // 蹴りの動き
    let pushAcc = 0;
    let pushAmt = 0;
    if (G.kick) {
      const k = G.kick;
      k.p += dt / k.dur;
      const p = Math.min(1, k.p);
      if (p < 0.25) {
        const t = M.easeInOut(p / 0.25);
        G.foot = bez2(k.from, [M.lerp(k.from[0], PLANT[0], 0.6), Math.min(k.from[1], PLANT[1]) - 22], PLANT, t);
        G.footAng = M.lerp(k.fromAng, 0.25, t);
        pushAmt = t;
      } else if (p < 0.7) {
        const t = (p - 0.25) / 0.45;
        if (!k.planted) {
          k.planted = true;
          G.events.push({ type: 'plant', s: k.s });
        }
        G.foot = lerp2(PLANT, PUSH_END, M.easeInOut(t));
        G.footAng = M.lerp(0.05, 0.55, Math.pow(t, 2));
        pushAcc = (k.s * KIMP * vref) / (0.45 * k.dur);
        pushAmt = 1;
      } else {
        const t = M.easeInOut((p - 0.7) / 0.3);
        G.foot = bez2(PUSH_END, [-58, -62], REST, t);
        G.footAng = M.lerp(0.55, 0, t);
        pushAmt = 1 - t;
      }
      if (k.p >= 1) {
        G.kick = null;
        if (G.queue) {
          G.queue = 0;
          startKick(G.qStrength, G.qAuto);
          G.qStrength = 1;
        }
      }
    } else {
      // 休み：足はデッキの後ろ
      G.foot = lerp2(G.foot, REST, Math.min(1, dt * 8));
      G.footAng = M.lerp(G.footAng, 0, Math.min(1, dt * 8));
    }
    G.dip = M.lerp(G.dip, pushAmt * 17, Math.min(1, dt * 14));

    // 速さ（摩擦は急な所ほど小さい＝よく転がる）
    const sl = C.slope(G.x) / 0.23;
    const c1 = 1.15 - 0.45 * M.clamp(sl, 0, 1);
    G.v += pushAcc * dt;
    G.v -= G.v * (c1 + (0.18 * G.v) / vref) * dt;
    if (G.v < 1.5 && !pushAcc) G.v = Math.max(0, G.v - 3 * dt);
    G.x += G.v * dt;
    if (G.x > C.X_MAX) {
      G.x = C.X_MAX;
      G.v = 0;
    }
    G.dist += G.v * dt;
    // 道のブロックの継ぎ目（車輪の音）
    const j = Math.floor(G.x / 44);
    if (j !== G.lastJoint) {
      if (G.v > 30) G.events.push({ type: 'joint' });
      G.lastJoint = j;
    }

    // 体の傾き・表情
    const sp = G.v / vref;
    G.lean = M.lerp(G.lean, 0.08 + 0.07 * Math.min(1.6, sp) + 0.1 * pushAmt, Math.min(1, dt * 6));
    G.joy = M.lerp(G.joy, M.clamp((sp - 0.5) * 1.4, 0, 1), Math.min(1, dt * 3));
    G.wonder = M.lerp(G.wonder, st.ts < 0.12 ? 1 : 0, Math.min(1, dt * 2.5));
    // まばたき
    G.blinkT -= dt;
    if (G.blinkT < 0) {
      G.blink = 0.14;
      G.blinkT = 2.5 + Math.random() * 3;
    }
    G.blink = Math.max(0, G.blink - dt);
    // 視線
    const tgt = st.lookTarget || [1, 0.05];
    G.look[0] = M.lerp(G.look[0], tgt[0], Math.min(1, dt * 5));
    G.look[1] = M.lerp(G.look[1], tgt[1], Math.min(1, dt * 5));
    // スカートのはためき
    G.skirt = M.lerp(G.skirt, Math.min(1.5, sp), Math.min(1, dt * 3));
    updateHair(dt, st);
  };

  // ------------------------------------------------------------------
  // 骨格（体の各点を計算）：直立座標（単位＝世界の単位、原点＝ボードの接地点）
  // ------------------------------------------------------------------
  function rot(p, a) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
  }
  function ik(h, f, l1, l2, bendSign) {
    let dx = f[0] - h[0];
    let dy = f[1] - h[1];
    let d = Math.hypot(dx, dy);
    const maxd = (l1 + l2) * 0.999;
    let ff = f;
    if (d > maxd) {
      ff = [h[0] + (dx / d) * maxd, h[1] + (dy / d) * maxd];
      dx = ff[0] - h[0];
      dy = ff[1] - h[1];
      d = maxd;
    }
    const a = Math.acos(M.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const base = Math.atan2(dy, dx);
    const ang = base + bendSign * a;
    return { knee: [h[0] + Math.cos(ang) * l1, h[1] + Math.sin(ang) * l1], foot: ff };
  }

  function skeleton() {
    const alpha = Math.atan(C.slope(G.x));
    const sk = { alpha };
    const B = (p) => rot(p, alpha); // ボード座標→直立座標
    sk.B = B;
    const breath = Math.sin(G.t * 2 * Math.PI * 0.27);
    const standAnkle = B([4, -38]);
    sk.hip = [standAnkle[0] - 12 - G.dip * 0.35, standAnkle[1] - 93 + G.dip];
    sk.standAnkle = standAnkle;
    const L = 74 + breath * 0.8;
    const lean = G.lean;
    sk.lean = lean;
    sk.neck = [sk.hip[0] + Math.sin(lean) * L, sk.hip[1] - Math.cos(lean) * L];
    sk.T = (u, v) => [sk.hip[0] + Math.cos(lean) * u + Math.sin(lean) * v, sk.hip[1] + Math.sin(lean) * u - Math.cos(lean) * v];
    sk.shoulder = sk.T(-3, 62 + breath * 0.6);
    sk.headC = [sk.neck[0] + Math.sin(lean * 0.4) * 30 + 4, sk.neck[1] - Math.cos(lean * 0.4) * 30];
    sk.headTilt = lean * 0.25 - 0.04 + G.look[1] * 0.25;
    // 足
    const kf = B(G.foot);
    sk.kickAnkle = kf;
    sk.kickAng = alpha + G.footAng;
    sk.stand = ik(sk.hip, standAnkle, THIGH, SHIN, -1);
    sk.kickLeg = ik(sk.T(3, -2), kf, THIGH, SHIN, -1);
    // 腕（ハンドル）
    sk.grip = B([30, -176]);
    sk.armN = ik(sk.shoulder, [sk.grip[0] - 2, sk.grip[1] + 2], UPPER, FORE, 1);
    sk.armF = ik(sk.T(-5, 63), [sk.grip[0] + 1, sk.grip[1] - 1], UPPER, FORE, 1);
    return sk;
  }

  // ------------------------------------------------------------------
  // ポニーテール（髪の揺れ：自分の動きと風）
  // ------------------------------------------------------------------
  function hairAnchor(sk) {
    const a = sk.headTilt;
    const p = rot([-25, 2], a);
    return [sk.headC[0] + p[0], sk.headC[1] + p[1]];
  }
  function updateHair(dt, st) {
    const sk = skeleton();
    const anc = hairAnchor(sk);
    const gy = C.ground(G.x, 1);
    const ax = G.x + anc[0];
    const ay = gy + anc[1];
    const N = 6;
    const SEG = 9;
    if (!G.hair) {
      G.hair = [];
      for (let i = 0; i < N; i++) G.hair.push({ x: ax - i * 3, y: ay + i * SEG, ox: ax - i * 3, oy: ay + i * SEG });
    }
    const h = G.hair;
    h[0].x = ax;
    h[0].y = ay;
    h[0].ox = ax;
    h[0].oy = ay;
    const steps = 2;
    const sdt = Math.min(dt, 0.05) / steps;
    const air = (st.wind || -40) * Math.min(1.5, st.ts) * 0.6;
    for (let s = 0; s < steps; s++) {
      for (let i = 1; i < N; i++) {
        const p = h[i];
        let vx = (p.x - p.ox) / sdt;
        let vy = (p.y - p.oy) / sdt;
        const ax2 = (air - vx) * 2.4;
        const ay2 = 900 + (0 - vy) * 1.2;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx * sdt * 0.985 + ax2 * sdt * sdt;
        p.y += vy * sdt * 0.985 + ay2 * sdt * sdt;
      }
      for (let it = 0; it < 3; it++) {
        for (let i = 1; i < N; i++) {
          const a = h[i - 1];
          const b = h[i];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const diff = (d - SEG) / d;
          if (i === 1) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
        // 根元は後ろ下向きに張る（髪のコシ）
        const p1 = h[1];
        p1.x += (ax - 6 - p1.x) * 0.25;
        p1.y += (ay + 6 - p1.y) * 0.25;
      }
    }
  }

  // ------------------------------------------------------------------
  // 描画ヘルパー
  // ------------------------------------------------------------------
  const LIGHT = [0.62, -0.78];
  function capsule(g, a, b, wa, wb) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const ad = Math.atan2(dy, dx);
    const nx = -Math.sin(ad);
    const ny = Math.cos(ad);
    g.beginPath();
    g.moveTo(a[0] + nx * wa, a[1] + ny * wa);
    g.lineTo(b[0] + nx * wb, b[1] + ny * wb);
    g.arc(b[0], b[1], wb, ad + Math.PI / 2, ad - Math.PI / 2, true);
    g.lineTo(a[0] - nx * wa, a[1] - ny * wa);
    g.arc(a[0], a[1], wa, ad - Math.PI / 2, ad + Math.PI / 2, true);
    g.closePath();
  }
  function limb(g, a, b, wa, wb, dark, base, light) {
    capsule(g, a, b, wa, wb);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L;
    let ny = dx / L;
    if (nx * LIGHT[0] + ny * LIGHT[1] < 0) {
      nx = -nx;
      ny = -ny;
    }
    const w = Math.max(wa, wb);
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const gr = g.createLinearGradient(mx - nx * w, my - ny * w, mx + nx * w, my + ny * w);
    gr.addColorStop(0, dark);
    gr.addColorStop(0.55, base);
    gr.addColorStop(0.88, base);
    gr.addColorStop(1, light);
    g.fillStyle = gr;
    g.fill();
  }

  // 靴（足首の位置と角度）
  function shoe(g, ankle, ang, far) {
    g.save();
    g.translate(ankle[0], ankle[1]);
    g.rotate(ang);
    // 靴下
    g.fillStyle = far ? '#d8d4de' : '#f4f2f6';
    g.beginPath();
    g.ellipse(-1, -3, 6.5, 6, 0, 0, Math.PI * 2);
    g.fill();
    // 甲
    g.beginPath();
    g.moveTo(-9, -2);
    g.quadraticCurveTo(-11, 6, -8, 9);
    g.lineTo(26, 9);
    g.quadraticCurveTo(31, 8, 30, 3);
    g.quadraticCurveTo(26, -3, 12, -3);
    g.quadraticCurveTo(4, -7, -9, -2);
    g.closePath();
    g.fillStyle = far ? '#cfcbd2' : '#f7f6f4';
    g.fill();
    // ピンクのライン
    g.strokeStyle = far ? '#c06a88' : '#ff6f9c';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-4, 3);
    g.quadraticCurveTo(8, 6, 18, 0);
    g.stroke();
    // 靴底
    g.fillStyle = far ? '#a9a4a0' : '#d4cfc8';
    g.beginPath();
    g.moveTo(-9, 7);
    g.lineTo(27, 7);
    g.quadraticCurveTo(31, 7, 30.5, 9.5);
    g.lineTo(-9, 10.5);
    g.closePath();
    g.fill();
    // ひも
    g.strokeStyle = far ? '#b5b0b8' : '#e0dde4';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(6, -4);
    g.lineTo(9, 1);
    g.moveTo(10, -3.5);
    g.lineTo(13, 1);
    g.stroke();
    g.restore();
  }

  // 車輪
  function wheel(g, cx, cy, r, ang, far) {
    g.save();
    g.translate(cx, cy);
    // タイヤ（半透明のピンク）
    const gr = g.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.2, 0, 0, r);
    gr.addColorStop(0, far ? '#c07090' : '#ffb3d4');
    gr.addColorStop(0.7, far ? '#a85a7a' : '#ff86bb');
    gr.addColorStop(1, far ? '#7a3a58' : '#d4588e');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    // ホイール
    g.fillStyle = far ? '#b8b8c0' : '#f2f2f6';
    g.beginPath();
    g.arc(0, 0, r * 0.58, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = far ? '#8a8a92' : '#c9c9d2';
    g.lineWidth = r * 0.14;
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = ang + (i * Math.PI * 2) / 5;
      g.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12);
      g.lineTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
    }
    g.stroke();
    g.fillStyle = '#6a6a74';
    g.beginPath();
    g.arc(0, 0, r * 0.15, 0, Math.PI * 2);
    g.fill();
    // 光の反射
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = r * 0.12;
    g.beginPath();
    g.arc(0, 0, r * 0.82, -1.9, -0.9);
    g.stroke();
    g.restore();
  }

  // ------------------------------------------------------------------
  // キックボード
  // ------------------------------------------------------------------
  function drawBoard(g, sk, part) {
    g.save();
    g.rotate(sk.alpha);
    if (part === 'back') {
      // 奥の前輪（三輪）
      wheel(g, 50, -21, 20, -G.dist / 20, true);
      g.restore();
      return;
    }
    const wa = -G.dist / 17;
    wheel(g, -50, -17, 17, wa, false);
    // 後ろのブレーキ（泥よけ）
    g.strokeStyle = '#3a3a44';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(-50, -17, 21, -2.7, -1.3);
    g.stroke();
    // デッキ
    g.beginPath();
    g.moveTo(-70, -36);
    g.quadraticCurveTo(-68, -42, -60, -42);
    g.lineTo(38, -42);
    g.quadraticCurveTo(48, -42, 50, -34);
    g.lineTo(46, -29);
    g.lineTo(-58, -29);
    g.quadraticCurveTo(-66, -29, -70, -36);
    g.closePath();
    const dg = g.createLinearGradient(0, -42, 0, -29);
    dg.addColorStop(0, '#b9a2ee');
    dg.addColorStop(0.5, '#9b7fd6');
    dg.addColorStop(1, '#6d55a8');
    g.fillStyle = dg;
    g.fill();
    // すべり止め
    g.fillStyle = '#2b2a30';
    g.beginPath();
    g.moveTo(-60, -42);
    g.lineTo(36, -42);
    g.lineTo(36, -39.5);
    g.lineTo(-62, -39.5);
    g.closePath();
    g.fill();
    // 前の軸受け
    g.fillStyle = '#7a62c0';
    g.beginPath();
    g.moveTo(34, -42);
    g.quadraticCurveTo(54, -50, 62, -30);
    g.lineTo(58, -24);
    g.quadraticCurveTo(48, -36, 34, -32);
    g.closePath();
    g.fill();
    // ハンドルの柱
    const cg = g.createLinearGradient(40, 0, 52, 0);
    cg.addColorStop(0, '#80868e');
    cg.addColorStop(0.45, '#e8ecf0');
    cg.addColorStop(1, '#8f969e');
    g.strokeStyle = cg;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(48, -40);
    g.lineTo(30, -172);
    g.stroke();
    g.strokeStyle = '#7b5cc7';
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(41.5, -88);
    g.lineTo(40.3, -97);
    g.stroke();
    // 手前の前輪
    wheel(g, 52, -20, 20, -G.dist / 20, false);
    g.restore();
  }

  function drawGripCap(g, sk) {
    // ハンドルのグリップ（こちら向き）
    const p = sk.grip;
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(sk.alpha);
    g.fillStyle = '#6a4cb5';
    g.beginPath();
    g.ellipse(2, 3, 9, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8f72dc';
    g.beginPath();
    g.ellipse(4, 1, 5, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // ------------------------------------------------------------------
  // 頭
  // ------------------------------------------------------------------
  const SKIN = '#f6d3bd';
  const SKIN_D = '#e2a98f';
  const HAIR = '#3b2417';

  function drawHead(g, sk) {
    g.save();
    g.translate(sk.headC[0], sk.headC[1]);
    g.rotate(sk.headTilt);
    // 頭の地肌
    g.fillStyle = SKIN;
    g.beginPath();
    g.arc(0, 0, 24, 0, Math.PI * 2);
    g.fill();
    // 顔の輪郭
    g.beginPath();
    g.moveTo(8, -17);
    g.quadraticCurveTo(23, -15, 24.5, -5);
    g.quadraticCurveTo(25, -1, 26.5, 2.5);
    g.quadraticCurveTo(31, 6, 28.4, 8.6);
    g.quadraticCurveTo(26, 9.4, 26, 10.4);
    g.quadraticCurveTo(27.8, 11.6, 26.8, 13.2);
    g.quadraticCurveTo(25.6, 14.2, 26.6, 15.6);
    g.quadraticCurveTo(26.2, 20.5, 20.5, 23);
    g.quadraticCurveTo(11, 26, 0, 20);
    g.lineTo(0, 0);
    g.closePath();
    const fg = g.createLinearGradient(-5, 0, 28, 0);
    fg.addColorStop(0, SKIN_D);
    fg.addColorStop(0.45, SKIN);
    fg.addColorStop(1, '#f9dccb');
    g.fillStyle = fg;
    g.fill();
    // ほっぺ
    const cg = g.createRadialGradient(14, 9, 0, 14, 9, 10);
    cg.addColorStop(0, 'rgba(240,130,130,0.55)');
    cg.addColorStop(1, 'rgba(240,130,130,0)');
    g.fillStyle = cg;
    g.beginPath();
    g.arc(14, 9, 10, 0, Math.PI * 2);
    g.fill();
    // 髪（うしろ・もみあげ）
    g.fillStyle = HAIR;
    g.beginPath();
    g.moveTo(-28, 6);
    g.quadraticCurveTo(-26, 18, -16, 21);
    g.quadraticCurveTo(-10, 14, -9, 6);
    g.quadraticCurveTo(-6, 1, 2, -2);
    g.lineTo(-10, -6);
    g.closePath();
    g.fill();
    // 前髪
    g.beginPath();
    g.moveTo(6, -16);
    g.quadraticCurveTo(18, -16, 25, -12);
    g.quadraticCurveTo(22, -10, 21, -7);
    g.quadraticCurveTo(18, -10, 15, -9);
    g.quadraticCurveTo(12, -11, 9, -9);
    g.closePath();
    g.fill();
    // 耳
    g.fillStyle = SKIN;
    g.beginPath();
    g.ellipse(-3, 4, 5.5, 7.5, 0.15, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = SKIN_D;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(-3, 4, 3.5, -1.2, 1.8);
    g.stroke();
    // 眉
    const wonder = G.wonder;
    g.strokeStyle = '#5a3a28';
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(12, -9 - wonder * 1.8);
    g.quadraticCurveTo(17, -11.5 - wonder * 2.2, 22, -9.5 - wonder * 1.5);
    g.stroke();
    // 目
    const ex = 18;
    const ey = -2;
    const open = G.blink > 0 ? 0.08 : 1;
    const joySquint = G.joy * 0.35;
    const eh = (4.4 + wonder * 0.8) * open * (1 - joySquint);
    if (open < 0.5) {
      g.strokeStyle = '#3a2418';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(ex - 4, ey);
      g.quadraticCurveTo(ex, ey + 2, ex + 4, ey);
      g.stroke();
    } else {
      g.fillStyle = '#fbfaf8';
      g.beginPath();
      g.ellipse(ex, ey, 4.3, eh, 0, 0, Math.PI * 2);
      g.fill();
      g.save();
      g.beginPath();
      g.ellipse(ex, ey, 4.3, eh, 0, 0, Math.PI * 2);
      g.clip();
      const lx = ex + 1 + G.look[0] * 1.2;
      const ly = ey + G.look[1] * 2.5;
      g.fillStyle = '#4a2a18';
      g.beginPath();
      g.arc(lx, ly, 3.8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#1a0e08';
      g.beginPath();
      g.arc(lx, ly, 2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(lx + 1.2, ly - 1.4, 1.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
      // まつげ
      g.strokeStyle = '#2a1810';
      g.lineWidth = 1.8;
      g.beginPath();
      g.ellipse(ex, ey, 4.3, eh, 0, Math.PI * 1.08, Math.PI * 1.98);
      g.stroke();
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(ex + 3.6, ey - eh * 0.7);
      g.lineTo(ex + 6, ey - eh * 0.95 - 1);
      g.stroke();
    }
    // 口
    g.fillStyle = '#b85a5a';
    if (wonder > 0.5) {
      g.beginPath();
      g.ellipse(25, 14, 1.8, 2.4, 0, 0, Math.PI * 2);
      g.fillStyle = '#7a2e30';
      g.fill();
    } else if (G.joy > 0.4) {
      g.beginPath();
      g.moveTo(21.5, 12.5);
      g.quadraticCurveTo(25, 12.2, 27, 12.6);
      g.quadraticCurveTo(26, 17, 22.5, 15.5);
      g.closePath();
      g.fillStyle = '#8a3236';
      g.fill();
      g.fillStyle = '#f3f0ee';
      g.fillRect(23, 12.4, 3.4, 1.4);
    } else {
      g.strokeStyle = '#b05a58';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(22, 13);
      g.quadraticCurveTo(24.5, 14.4, 26.6, 13.2);
      g.stroke();
    }
    // ヘルメット
    drawHelmet(g);
    g.restore();
  }

  function drawHelmet(g) {
    const cx = -3;
    const cy = -9;
    const rx = 33;
    const ry = 28.5;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, -0.12, 2.36, true);
    g.quadraticCurveTo(-4, -3, 29.8, -12.4);
    g.closePath();
    const hg = g.createRadialGradient(8, -28, 2, cx, cy, 40);
    hg.addColorStop(0, '#c9f4ec');
    hg.addColorStop(0.35, '#5fcabd');
    hg.addColorStop(0.8, '#3a9e93');
    hg.addColorStop(1, '#2b7a72');
    g.fillStyle = hg;
    g.fill();
    // 下のふち
    g.strokeStyle = '#2a6e67';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(-26.5, 10);
    g.quadraticCurveTo(-4, -3, 29.8, -12.4);
    g.stroke();
    // 通気口
    g.fillStyle = '#1f514c';
    for (const [x, y, a] of [
      [-16, -30, -0.6],
      [-2, -35, -0.15],
      [12, -32, 0.35],
    ]) {
      g.beginPath();
      g.ellipse(x, y, 7, 2.6, a, 0, Math.PI * 2);
      g.fill();
    }
    // ひさし
    g.fillStyle = '#2b3a40';
    g.beginPath();
    g.moveTo(25, -15);
    g.quadraticCurveTo(34, -15, 37, -11);
    g.quadraticCurveTo(31, -10, 27, -10);
    g.closePath();
    g.fill();
    // あごひも
    g.strokeStyle = '#3a3a40';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-6, 3);
    g.lineTo(2, 12);
    g.lineTo(17, 23);
    g.moveTo(2, 12);
    g.lineTo(9, 2);
    g.stroke();
    g.fillStyle = '#2a2a30';
    g.fillRect(0, 10, 4, 4);
    // 逆光のふち（右上）
    g.strokeStyle = 'rgba(255,240,200,0.85)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(cx, cy, rx - 1, ry - 1, 0, -1.7, -0.35);
    g.stroke();
  }

  function drawPonytail(g, sk, ox, oy) {
    const h = G.hair;
    if (!h) return;
    const gy = C.ground(G.x, 1);
    const pts = h.map((p) => [p.x - G.x, p.y - gy]);
    g.fillStyle = HAIR;
    // ゴム
    g.beginPath();
    // 太さの変わる房
    const left = [];
    const right = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const L = Math.hypot(dx, dy) || 1;
      const w = M.lerp(7, 1.5, i / (pts.length - 1)) * (i === 0 ? 0.8 : 1);
      left.push([pts[i][0] - (dy / L) * w, pts[i][1] + (dx / L) * w]);
      right.push([pts[i][0] + (dy / L) * w, pts[i][1] - (dx / L) * w]);
    }
    g.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) g.lineTo(left[i][0], left[i][1]);
    for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(140,90,60,0.6)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] + 1, pts[i][1]);
    g.stroke();
    g.fillStyle = '#ff6f9c';
    g.beginPath();
    g.arc(pts[0][0], pts[0][1], 4.2, 0, Math.PI * 2);
    g.fill();
  }

  // ------------------------------------------------------------------
  // 体
  // ------------------------------------------------------------------
  const JK = '#f08da0';
  const JK_D = '#c8667c';
  const JK_L = '#ffd0d8';
  const LEG = '#2d3452';
  const LEG_D = '#1c2138';
  const LEG_L = '#5a6390';

  function drawTorso(g, sk) {
    const T = sk.T;
    // スカート
    const fl = G.skirt * 4;
    g.beginPath();
    let p = T(-20, 6);
    g.moveTo(p[0], p[1]);
    p = T(-29 - fl, -26);
    g.lineTo(p[0], p[1]);
    let c = T(-4, -30 - fl * 0.2);
    p = T(23, -25 + fl * 0.3);
    g.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    p = T(18, 6);
    g.lineTo(p[0], p[1]);
    g.closePath();
    const sg = g.createLinearGradient(...T(-20, 0), ...T(20, 0));
    sg.addColorStop(0, '#3e5590');
    sg.addColorStop(0.6, '#5d7bb8');
    sg.addColorStop(1, '#8ea7d8');
    g.fillStyle = sg;
    g.fill();
    g.strokeStyle = 'rgba(30,40,80,0.35)';
    g.lineWidth = 1.5;
    g.beginPath();
    for (const u of [-14, -4, 6, 14]) {
      const a = T(u * 0.8, 2);
      const b = T(u * 1.15, -26);
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
    }
    g.stroke();
    // ジャケット
    g.beginPath();
    const J = [
      [-20, 0],
      [-21, 38],
      [-16, 64],
      [-5, 76],
      [8, 75],
      [16, 62],
      [19, 34],
      [18, 6],
      [17, -2],
      [-20, -3],
    ];
    for (let i = 0; i < J.length; i++) {
      const q = T(J[i][0], J[i][1]);
      if (i === 0) g.moveTo(q[0], q[1]);
      else g.lineTo(q[0], q[1]);
    }
    g.closePath();
    const jg = g.createLinearGradient(...T(-22, 30), ...T(20, 40));
    jg.addColorStop(0, JK_D);
    jg.addColorStop(0.5, JK);
    jg.addColorStop(0.85, JK);
    jg.addColorStop(1, JK_L);
    g.fillStyle = jg;
    g.fill();
    // キルトの縫い目
    g.strokeStyle = 'rgba(170,70,95,0.45)';
    g.lineWidth = 1.4;
    g.beginPath();
    for (const v of [14, 30, 46, 61]) {
      const a = T(-19, v);
      const m = T(0, v - 3);
      const b = T(18, v);
      g.moveTo(a[0], a[1]);
      g.quadraticCurveTo(m[0], m[1], b[0], b[1]);
    }
    g.stroke();
    // ファスナー
    g.strokeStyle = 'rgba(120,60,80,0.6)';
    g.beginPath();
    let a = T(17.5, 2);
    let b = T(15, 64);
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    // フード
    const hd = T(-15, 72);
    g.fillStyle = JK_D;
    g.beginPath();
    g.ellipse(hd[0], hd[1], 13, 9, sk.lean, 0, Math.PI * 2);
    g.fill();
    // えり
    const cl = T(3, 76);
    g.fillStyle = JK;
    g.beginPath();
    g.ellipse(cl[0], cl[1], 12, 5.5, sk.lean - 0.1, 0, Math.PI * 2);
    g.fill();
    // 逆光のふち
    g.strokeStyle = 'rgba(255,225,200,0.7)';
    g.lineWidth = 2;
    g.beginPath();
    a = T(-16, 64);
    b = T(-5, 76);
    const d = T(8, 75);
    g.moveTo(a[0], a[1]);
    g.quadraticCurveTo(b[0], b[1], d[0], d[1]);
    g.stroke();
  }

  function drawNeck(g, sk) {
    const nb = sk.T(1, 72);
    const hb = [sk.headC[0] - 2, sk.headC[1] + 18];
    limb(g, nb, hb, 7.5, 7, SKIN_D, SKIN, '#fbe3d4');
  }

  function drawArm(g, sk, arm, far) {
    const sh = far ? sk.T(-5, 63) : sk.shoulder;
    const el = arm.knee;
    const wr = arm.foot;
    if (far) {
      limb(g, sh, el, 8.5, 7.5, '#8a4458', '#b0566e', '#c46a80');
      limb(g, el, wr, 7.5, 6.5, '#8a4458', '#b0566e', '#c46a80');
    } else {
      limb(g, sh, el, 9, 8, JK_D, JK, JK_L);
      limb(g, el, wr, 8, 7, JK_D, JK, JK_L);
      // 袖口
      g.fillStyle = '#e07a90';
      g.beginPath();
      g.arc(wr[0], wr[1], 7.2, 0, Math.PI * 2);
      g.fill();
    }
    // 手（グリップを握る）
    g.fillStyle = far ? SKIN_D : SKIN;
    g.beginPath();
    g.ellipse(wr[0] + 4, wr[1] + 1, 7, 6, 0.3, 0, Math.PI * 2);
    g.fill();
    if (!far) {
      g.strokeStyle = SKIN_D;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(wr[0] + 2, wr[1] - 2);
      g.lineTo(wr[0] + 9, wr[1] + 1);
      g.moveTo(wr[0] + 2, wr[1] + 1);
      g.lineTo(wr[0] + 9, wr[1] + 4);
      g.stroke();
    }
  }

  function drawLeg(g, hip, leg, ankleAng, far) {
    const knee = leg.knee;
    const ankle = leg.foot;
    if (far) {
      limb(g, hip, knee, 11, 9, '#141828', '#222842', '#3a4266');
      limb(g, knee, ankle, 9, 6.5, '#141828', '#222842', '#3a4266');
    } else {
      limb(g, hip, knee, 11.5, 9.5, LEG_D, LEG, LEG_L);
      limb(g, knee, ankle, 9.5, 6.5, LEG_D, LEG, LEG_L);
    }
    shoe(g, ankle, ankleAng, far);
  }

  // ------------------------------------------------------------------
  // 影（地面）
  // ------------------------------------------------------------------
  G.drawShadow = function (g) {
    const A = KB.A;
    const r = KB.Scene.groundRect(G.x - 95, 0.955, 175, 0.045);
    g.globalAlpha = 0.32;
    g.drawImage(A.blobDark, r[0], r[1], r[2], r[3]);
    const r2 = KB.Scene.groundRect(G.x, 0.995, 85, 0.012);
    g.globalAlpha = 0.45;
    g.drawImage(A.blobDark, r2[0], r2[1], r2[2], r2[3]);
    g.globalAlpha = 1;
  };

  // ------------------------------------------------------------------
  // 全身を描く
  // ------------------------------------------------------------------
  let off = null;
  let offG = null;
  G.screenBox = [0, 0, 0, 0];
  G.draw = function (g, st) {
    const sk = skeleton();
    G.sk = sk;
    const k = V.k(1);
    const ox = V.sx(G.x, 1);
    const oy = V.sy(C.ground(G.x, 1), 1);
    // 一度オフスクリーンに描いて、木陰の明るさを乗せる
    const bw = Math.ceil(300 * k);
    const bh = Math.ceil(330 * k);
    if (!off || off.width < bw || off.height < bh) {
      off = KB.A.makeCanvas(bw, bh);
      offG = off.getContext('2d');
    }
    const bx = 150 * k;
    const by = 300 * k;
    offG.setTransform(1, 0, 0, 1, 0, 0);
    offG.clearRect(0, 0, off.width, off.height);
    offG.setTransform(k, 0, 0, k, bx, by);
    const o = offG;
    // 奥→手前
    drawBoard(o, sk, 'back');
    drawArm(o, sk, sk.armF, true);
    drawPonytail(o, sk);
    drawLeg(o, sk.hip, sk.stand, sk.alpha, true);
    drawBoard(o, sk, 'front');
    drawTorso(o, sk);
    drawNeck(o, sk);
    drawLeg(o, sk.T(3, -2), sk.kickLeg, sk.kickAng, false);
    drawHead(o, sk);
    drawArm(o, sk, sk.armN, false);
    drawGripCap(o, sk);
    // 木陰
    const shade = st.girlShade || 0;
    const sun = 1 - shade;
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = 'source-atop';
    if (shade > 0.02) {
      o.fillStyle = `rgba(25,30,55,${shade * 0.33})`;
      o.fillRect(0, 0, bw, bh);
    }
    // 日なたのあたたかさ（右上から）
    const wg = o.createLinearGradient(bw, 0, bw * 0.4, bh * 0.6);
    wg.addColorStop(0, `rgba(255,214,150,${0.22 * sun})`);
    wg.addColorStop(1, 'rgba(255,214,150,0)');
    o.fillStyle = wg;
    o.fillRect(0, 0, bw, bh);
    // 雲の影
    if (st.cloudDim > 0.01) {
      o.fillStyle = `rgba(40,50,70,${st.cloudDim * 0.25})`;
      o.fillRect(0, 0, bw, bh);
    }
    o.globalCompositeOperation = 'source-over';
    g.drawImage(off, 0, 0, bw, bh, ox - bx, oy - by, bw, bh);
    G.screenBox = [ox - bx, oy - by, bw, bh];
    G.headScreen = [ox + sk.headC[0] * k, oy + sk.headC[1] * k];
  };

  G.consumeEvents = function () {
    const e = G.events;
    G.events = [];
    return e;
  };
})();
