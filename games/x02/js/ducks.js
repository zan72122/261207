/* ひと蹴りキックボード — 池のアヒル（マガモ）：驚いて飛び立ち、空をぐるりと回って戻る */
'use strict';
(function () {
  const KB = window.KB;
  const { M, C, V } = KB;
  const D = (KB.Ducks = { list: [], ev: null });

  // 輪を描いて飛ぶ道すじ（上から見て反時計回り）
  const LOOP = { cx: 6150, rx: 1350, cz: 2.45, rz: 1.0, alt: 700, aa: 90 };
  const OMEGA = 1.08;
  function loopPos(th, dr, da) {
    return {
      x: LOOP.cx + (LOOP.rx + dr) * Math.cos(th),
      z: LOOP.cz + (LOOP.rz + dr / C.ZU) * Math.sin(th),
      alt: LOOP.alt + LOOP.aa * Math.sin(th + 0.5) + da,
    };
  }
  function loopVel(th) {
    // dθ/dt = OMEGA のときの速度（x単位/秒, z単位/秒, alt/秒）
    return {
      x: -LOOP.rx * Math.sin(th) * OMEGA,
      z: LOOP.rz * Math.cos(th) * OMEGA,
      alt: LOOP.aa * Math.cos(th + 0.5) * OMEGA,
    };
  }
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }

  const HOMES = [
    [5060, 1.34, 1],
    [5300, 1.6, 0],
    [5520, 1.27, 1],
    [5760, 1.78, 1],
    [5180, 1.98, 0],
    [5980, 1.45, 1],
    [6240, 2.1, 0],
    [5640, 2.32, 1],
    [6120, 1.22, 0],
  ];
  const LANDS = [
    [6950, 1.5],
    [7250, 1.8],
    [7520, 1.42],
    [7800, 2.05],
    [7100, 2.3],
    [7600, 2.6],
    [8000, 1.65],
    [7350, 1.3],
    [6800, 1.95],
  ];

  D.reset = function () {
    const rnd = M.rng(55);
    D.ev = null;
    D.done = false;
    D.list = HOMES.map((h, i) => {
      const d = {
        i,
        male: !!h[2],
        x: h[0],
        z: h[1],
        alt: 0,
        facing: rnd() < 0.5 ? -1 : 1,
        swimV: 10 + rnd() * 12,
        ph: rnd() * 6.28,
        dabT: 3 + rnd() * 10,
        dab: 0,
        rippleT: rnd() * 2,
        turnT: 4 + rnd() * 8,
        state: 'swim',
        flapPh: rnd() * 6.28,
        flapAmp: 0,
        pitch: 0,
        headUp: 0,
        legs: 0,
        wingSet: 0,
        // 飛び立ち計画
        delay: 0.16 + rnd() * 0.32,
        dr: (rnd() - 0.5) * 260,
        da: (rnd() - 0.5) * 140,
        thOff: -rnd() * 0.5,
        land: LANDS[i],
        quackT: 1 + rnd() * 3,
        prev: null,
        leapDone: false,
        landDone: false,
        dir: 1,
        sx: 0,
        sy: 0,
      };
      return d;
    });
  };

  // 飛んでいるあいだの位置（驚いてからの世界時間 te の関数）
  function flightPlan(d) {
    if (d.plan) return d.plan;
    const t0 = d.delay;
    const t1 = t0 + 0.6;
    const t2 = t1 + 2.3;
    const thE = -0.45 + d.thOff;
    const thX = 3.45 + Math.PI * 2 + d.thOff * 0.3;
    const t3 = t2 + (thX - thE) / OMEGA;
    const t4 = t3 + 2.7;
    const t5 = t4 + 0.75;
    d.plan = { t0, t1, t2, t3, t4, t5, thE, thX, hx: d.x, hz: d.z };
    return d.plan;
  }

  function flightPos(d, te) {
    const P = flightPlan(d);
    if (te < P.t0) return { x: P.hx, z: P.hz, alt: 0, phase: 'alert' };
    if (te < P.t1) {
      const s = (te - P.t0) / (P.t1 - P.t0);
      return { x: P.hx + 50 * s, z: P.hz + 0.03 * s, alt: 200 * M.easeOut(s), phase: 'leap' };
    }
    if (te < P.t2) {
      const s = (te - P.t1) / (P.t2 - P.t1);
      const a = { x: P.hx + 50, z: P.hz + 0.03, alt: 200 };
      const e = loopPos(P.thE, d.dr, d.da);
      const ev = loopVel(P.thE);
      const T = (P.t2 - P.t1) / 3;
      return {
        x: bez(a.x, a.x + 600, e.x - ev.x * T, e.x, s),
        z: bez(a.z, a.z + 0.15, e.z - ev.z * T, e.z, s),
        alt: bez(a.alt, a.alt + 330, e.alt - ev.alt * T, e.alt, s),
        phase: 'climb',
      };
    }
    if (te < P.t3) {
      const th = P.thE + (te - P.t2) * OMEGA;
      const p = loopPos(th, d.dr, d.da);
      p.phase = 'loop';
      return p;
    }
    if (te < P.t4) {
      const s = (te - P.t3) / (P.t4 - P.t3);
      const a = loopPos(P.thX, d.dr, d.da);
      const av = loopVel(P.thX);
      const T = (P.t4 - P.t3) / 3;
      const L = { x: d.land[0], z: d.land[1] };
      return {
        x: bez(a.x, a.x + av.x * T, L.x - 520, L.x - 60, s),
        z: bez(a.z, a.z + av.z * T, L.z + 0.05, L.z, s),
        alt: bez(a.alt, a.alt + av.alt * T * 0.5, 160, 6, s),
        phase: 'descend',
        s,
      };
    }
    if (te < P.t5) {
      const s = (te - P.t4) / (P.t5 - P.t4);
      return { x: d.land[0] - 60 + 90 * M.easeOut(s), z: d.land[1], alt: 6 * (1 - s), phase: 'skid', s };
    }
    return null;
  }

  D.trigger = function () {
    if (D.ev) return;
    D.ev = { t: 0 };
    for (const d of D.list) {
      d.plan = null;
      flightPlan(d);
    }
    KB.Audio.quack(1.0, 0.0, 1.1);
  };

  D.update = function (dtw, st) {
    const F = KB.FX;
    const wt = st.worldTime;
    if (D.ev) D.ev.t += dtw;
    let maxEnd = 0;
    for (const d of D.list) if (d.plan) maxEnd = Math.max(maxEnd, d.plan.t5);
    for (const d of D.list) {
      d.ph += dtw;
      if (D.ev && d.state !== 'swim2') {
        const te = D.ev.t;
        const P = flightPlan(d);
        const p = flightPos(d, te);
        if (!p) {
          // 着水して泳ぎに戻る
          d.state = 'swim2';
          d.alt = 0;
          d.x = d.land[0] + 30;
          d.z = d.land[1];
          d.facing = 1;
          d.headUp = 0.3;
          d.pitch = 0;
          d.flapAmp = 0;
          d.legs = 0;
          continue;
        }
        const ox = d.x;
        const oz = d.z;
        const oa = d.alt;
        d.x = p.x;
        d.z = p.z;
        d.alt = p.alt;
        d.phase = p.phase;
        // 画面上の進む向き
        const dx = (d.x - ox) / Math.max(1e-4, d.z) ;
        const dy = -(d.alt - oa) / Math.max(1e-4, d.z) + (d.z - oz) * 0;
        if (Math.abs(dx) > 0.02) d.dir = dx > 0 ? 1 : -1;
        if (p.phase === 'alert') {
          d.headUp = Math.min(1, d.headUp + dtw * 6);
          d.state = 'alert';
          if (te > 0.05 && !d.quacked) {
            d.quacked = true;
            if (d.i % 2 === 0) KB.Audio.quack(d.male ? 0.8 : 1.05, panOf(d), 0.8);
          }
        } else {
          d.state = 'fly';
          d.headUp = 1;
        }
        if (p.phase === 'leap' && !d.leapDone) {
          d.leapDone = true;
          const y = C.WATER;
          F.splash(d.x, y, d.z, 56, 900, 1.5, 80 * d.dir);
          F.ripple(d.x, d.z, 120, 1.2);
          F.ripple(d.x, d.z, 60, 1);
          F.foam(d.x, d.z, 80);
          KB.Audio.splash(0.9, panOf(d));
          if (d.i % 3 === 0) KB.Audio.quack(d.male ? 0.75 : 1.0, panOf(d), 1);
        }
        if ((p.phase === 'leap' || p.phase === 'climb') && te - P.t0 < 0.8) {
          // 体からしずくが落ちる
          if (Math.random() < dtw * 30) F.splash(d.x, C.WATER - d.alt, d.z, 1, 60, 2.5, 0);
        }
        // はばたき
        let freq = 5.6;
        let amp = 1;
        let pitchT = M.clamp(dy / Math.max(0.1, Math.abs(dx) + Math.abs(dy)), -0.5, 0.5) * 0.7;
        if (p.phase === 'leap') {
          freq = 9;
          pitchT = -0.75;
        } else if (p.phase === 'climb') {
          freq = 7.5;
          pitchT = -0.35;
        } else if (p.phase === 'descend') {
          // 滑空→着水前に羽ばたいてブレーキ
          freq = p.s > 0.72 ? 8 : 5;
          amp = p.s < 0.35 ? 1 : p.s < 0.72 ? 0.25 : 1;
          pitchT = p.s > 0.72 ? -0.55 : 0.05;
          d.legs = M.smooth(0.65, 0.9, p.s);
        } else if (p.phase === 'skid') {
          freq = 6;
          amp = 1 - p.s;
          pitchT = -0.25 * (1 - p.s);
          d.legs = 1 - p.s;
          if (!d.landDone) {
            d.landDone = true;
            F.splash(d.x + 30, C.WATER, d.z, 26, 520, 1.2, 260);
            F.ripple(d.x, d.z, 100, 1.1);
            F.foam(d.x + 20, d.z, 70);
            KB.Audio.splash(0.6, panOf(d));
          }
          if (Math.random() < dtw * 40) F.splash(d.x + 40, C.WATER, d.z, 2, 260, 1.0, 200);
        } else {
          d.legs = 0;
        }
        d.flapPh += dtw * freq * Math.PI * 2;
        d.flapAmp = M.lerp(d.flapAmp, amp, Math.min(1, dtw * 8));
        d.pitch = M.lerp(d.pitch, pitchT, Math.min(1, dtw * 5));
        // 飛行中にときどき鳴く
        d.quackT -= dtw;
        if (d.quackT < 0 && (p.phase === 'loop' || p.phase === 'climb')) {
          d.quackT = 2.5 + Math.random() * 4;
          KB.Audio.quack(d.male ? 0.75 : 1.0, panOf(d), 0.45);
        }
      } else {
        // 泳ぐ（ふだんの様子）
        d.state = d.state === 'swim2' ? 'swim2' : 'swim';
        d.alt = 0;
        d.headUp = Math.max(0, d.headUp - dtw * 0.6);
        d.turnT -= dtw;
        if (d.turnT < 0) {
          d.turnT = 5 + Math.random() * 9;
          d.facing = -d.facing;
        }
        const home = d.state === 'swim2' ? d.land : [d.plan ? d.plan.hx : HOMES[d.i][0], HOMES[d.i][1]];
        if (d.x > home[0] + 260) d.facing = -1;
        if (d.x < home[0] - 260) d.facing = 1;
        d.dir = d.facing;
        d.x += d.facing * d.swimV * dtw * (d.dab > 0 ? 0.2 : 1);
        // 逆立ち（えさを探す）
        d.dabT -= dtw;
        if (d.dabT < 0 && d.dab <= 0) {
          d.dab = 2.6;
          d.dabT = 7 + Math.random() * 12;
          F.ripple(d.x + d.facing * 40, d.z, 50, 0.7);
        }
        if (d.dab > 0) d.dab -= dtw;
        d.rippleT -= dtw;
        if (d.rippleT < 0) {
          d.rippleT = 1.6 + Math.random() * 1.2;
          F.ripple(d.x, d.z, 34, 0.45);
        }
      }
    }
    if (D.ev && maxEnd > 0 && D.ev.t > maxEnd + 3.0) D.done = true;
  };

  function panOf(d) {
    return M.clamp((V.sx(d.x, d.z) / V.W - 0.5) * 1.6, -1, 1);
  }

  D.flapLevel = function () {
    // 羽音の大きさ（はばたいている鳥の数と近さ）
    let s = 0;
    let ph = 0;
    for (const d of D.list) {
      if (d.state !== 'fly') continue;
      const near = 1 / Math.max(1, d.z);
      s += d.flapAmp * near;
      ph = d.flapPh;
    }
    return [Math.min(1.5, s * 0.35), ph];
  };

  D.collect = function (list) {
    for (const d of D.list) list.push({ z: d.z, o: d, d: drawDuck });
  };

  // ------------------------------------------------------------------
  // 描く
  // ------------------------------------------------------------------
  const DR = {
    head: '#1d5a36',
    headHi: '#3fae6e',
    collar: '#f4f2ea',
    breast: '#6e3a28',
    flank: '#c9c5bc',
    back: '#8b8174',
    tail: '#1e1e22',
    bill: '#dcc63e',
  };
  const HN = {
    head: '#8a6a48',
    headHi: '#b08a60',
    breast: '#8a6644',
    flank: '#9a7650',
    back: '#7a5a3a',
    tail: '#6a4a30',
    bill: '#d0782c',
  };

  function drawDuck(g, d, st) {
    const k = V.k(d.z) * 1.22;
    const px = V.sx(d.x, d.z);
    const wy = V.sy(C.WATER, d.z);
    const py = V.sy(C.WATER - d.alt, d.z);
    if (px < -200 * k || px > V.W + 200 * k || py < -200 * k || py > V.H + 100) return;
    d.sx = px;
    d.sy = py;
    const bob = d.alt < 1 ? Math.sin(d.ph * 1.7) * 1.3 : 0;
    if (d.state === 'fly') {
      // 水面に近いときは映りこみ
      if (d.alt < 400 && C.inPond(d.x, d.z)) {
        g.save();
        g.globalAlpha = 0.3 * (1 - d.alt / 400);
        g.translate(px, wy + (wy - py));
        g.scale(k * d.dir, -k);
        flyBody(g, d);
        g.restore();
      }
      g.save();
      g.translate(px, py);
      g.scale(k * d.dir, k);
      g.rotate(d.pitch);
      flyBody(g, d);
      g.restore();
      return;
    }
    // 泳いでいる・驚いている
    // 引き波
    if (d.state !== 'alert' && d.dab <= 0) {
      g.strokeStyle = 'rgba(230,240,240,0.28)';
      g.lineWidth = Math.max(1, 1.4 * V.S);
      const bx = px + d.dir * 30 * k;
      g.beginPath();
      g.moveTo(bx, wy + 1);
      g.lineTo(bx - d.dir * 120 * k, wy - 6 * k * 0.4);
      g.moveTo(bx, wy + 1);
      g.lineTo(bx - d.dir * 120 * k, wy + 10 * k * 0.4);
      g.stroke();
    }
    // 映りこみ
    g.save();
    g.globalAlpha = 0.32;
    g.translate(px, wy + bob * k);
    g.scale(k * d.dir, -k * 0.9);
    swimBody(g, d, false);
    g.restore();
    g.save();
    g.translate(px, wy + bob * k);
    g.scale(k * d.dir, k);
    swimBody(g, d, true);
    g.restore();
  }

  function swimBody(g, d, clip) {
    const P = d.male ? DR : HN;
    const dabA = d.dab > 0 ? Math.sin(Math.min(1, (2.6 - d.dab) / 0.4) * Math.PI * 0.5) * Math.min(1, d.dab / 0.4) * 1.05 : 0;
    g.save();
    if (clip) {
      g.beginPath();
      g.rect(-120, -140, 240, 141);
      g.clip();
    }
    if (dabA > 0) {
      g.translate(30, 0);
      g.rotate(-dabA);
      g.translate(-30, 0);
    }
    // 体
    g.beginPath();
    g.moveTo(-62, -9);
    g.quadraticCurveTo(-56, -24, -40, -28);
    g.quadraticCurveTo(-5, -38, 24, -32);
    g.quadraticCurveTo(44, -26, 46, -8);
    g.quadraticCurveTo(44, 2, 36, 4);
    g.lineTo(-50, 4);
    g.quadraticCurveTo(-60, 0, -62, -9);
    g.closePath();
    const bg = g.createLinearGradient(0, -38, 0, 4);
    bg.addColorStop(0, M.css(M.shade(M.hex(P.flank), 1.08)));
    bg.addColorStop(1, M.css(M.shade(M.hex(P.flank), 0.72)));
    g.fillStyle = bg;
    g.fill();
    if (!d.male) {
      // メスのまだら模様
      g.fillStyle = 'rgba(70,45,25,0.45)';
      for (let i = 0; i < 26; i++) {
        const x = -52 + ((i * 37) % 92);
        const y = -30 + ((i * 13) % 30);
        g.beginPath();
        g.ellipse(x, y, 5, 2.4, 0.3, 0, Math.PI * 2);
        g.fill();
      }
    }
    // 胸（オスは栗色）
    g.fillStyle = P.breast;
    g.beginPath();
    g.moveTo(20, -32);
    g.quadraticCurveTo(44, -26, 46, -8);
    g.quadraticCurveTo(40, -2, 30, -6);
    g.quadraticCurveTo(26, -20, 20, -32);
    g.closePath();
    g.fill();
    // 背中とたたんだ翼
    g.fillStyle = P.back;
    g.beginPath();
    g.moveTo(-50, -24);
    g.quadraticCurveTo(-10, -38, 22, -31);
    g.quadraticCurveTo(0, -18, -40, -14);
    g.closePath();
    g.fill();
    // 翼鏡（青い帯）
    g.fillStyle = '#3a42b0';
    g.beginPath();
    g.moveTo(-36, -17);
    g.lineTo(-14, -19.5);
    g.lineTo(-14, -16.5);
    g.lineTo(-36, -14);
    g.closePath();
    g.fill();
    g.strokeStyle = '#f2f2f2';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-37, -18.2);
    g.lineTo(-13, -20.8);
    g.stroke();
    // 尾
    g.fillStyle = P.tail;
    g.beginPath();
    g.moveTo(-50, -20);
    g.quadraticCurveTo(-66, -18, -66, -8);
    g.lineTo(-56, -6);
    g.closePath();
    g.fill();
    if (d.male) {
      // オスのくるっとした尾羽
      g.strokeStyle = '#111';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(-54, -20);
      g.quadraticCurveTo(-56, -32, -48, -30);
      g.stroke();
      g.fillStyle = '#eeeae2';
      g.beginPath();
      g.moveTo(-60, -10);
      g.lineTo(-70, -9);
      g.lineTo(-62, -5);
      g.closePath();
      g.fill();
    }
    // 首と頭
    const up = d.headUp;
    const hx = 40 + up * 2;
    const hy = -52 - up * 14;
    g.fillStyle = d.male ? P.head : P.breast;
    g.beginPath();
    g.moveTo(24, -30);
    g.quadraticCurveTo(30, -42, hx - 8, hy + 6);
    g.lineTo(hx + 6, hy + 8);
    g.quadraticCurveTo(40, -30, 42, -20);
    g.closePath();
    g.fill();
    if (d.male) {
      g.strokeStyle = DR.collar;
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(29, -36 - up * 4);
      g.lineTo(42, -33 - up * 4);
      g.stroke();
    }
    const hg = g.createRadialGradient(hx + 2, hy - 6, 1, hx, hy, 15);
    hg.addColorStop(0, P.headHi);
    hg.addColorStop(1, P.head);
    g.fillStyle = hg;
    g.beginPath();
    g.ellipse(hx, hy, 13.5, 11, -0.15, 0, Math.PI * 2);
    g.fill();
    if (!d.male) {
      g.strokeStyle = 'rgba(50,30,15,0.8)';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(hx - 10, hy - 3);
      g.lineTo(hx + 12, hy - 1);
      g.stroke();
    }
    // くちばし
    g.fillStyle = P.bill;
    g.beginPath();
    g.moveTo(hx + 10, hy - 3);
    g.quadraticCurveTo(hx + 24, hy - 3, hx + 29, hy + 2);
    g.quadraticCurveTo(hx + 22, hy + 5, hx + 10, hy + 4);
    g.closePath();
    g.fill();
    if (!d.male) {
      g.fillStyle = '#4a3a2a';
      g.beginPath();
      g.ellipse(hx + 18, hy - 0.5, 5, 2, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#111';
    g.beginPath();
    g.arc(hx + 4, hy - 3, 1.9, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.beginPath();
    g.arc(hx + 4.6, hy - 3.6, 0.7, 0, Math.PI * 2);
    g.fill();
    // 逆光のふち
    g.strokeStyle = 'rgba(255,240,205,0.6)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-40, -29);
    g.quadraticCurveTo(-5, -39, 24, -33);
    g.stroke();
    g.restore();
  }

  // 翼（片方）：細長く後ろへとがる。上げると裏（明るい灰色）、下げると表（翼鏡が見える）
  function wing(g, theta, far, male) {
    const span = 94;
    const s = Math.sin(theta);
    const c = Math.cos(theta);
    const pr = (far ? -0.14 : 0.18) * c;
    const Y = (u) => -6 - u * span * s + u * span * pr;
    const X = (x) => x + (far ? 5 : 0);
    const pts = [
      [12, 0],
      [17, 0.3],
      [10, 0.6],
      [-4, 0.86],
      [-24, 1.0],
      [-30, 0.93],
      [-24, 0.78],
      [-21, 0.62],
      [-25, 0.42],
      [-22, 0.16],
      [-16, 0],
    ];
    const under = far ? s < 0 : s > 0;
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = X(pts[i][0]);
      const y = Y(pts[i][1]);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    let base;
    if (far) base = male ? '#58524a' : '#5a4430';
    else if (under) base = male ? '#c9c3b8' : '#c4b6a2';
    else base = male ? '#857d71' : '#82644a';
    g.fillStyle = base;
    g.fill();
    // 風切り羽（先は濃い）
    g.fillStyle = far ? 'rgba(25,20,15,0.45)' : under ? 'rgba(95,90,85,0.55)' : 'rgba(40,35,30,0.55)';
    g.beginPath();
    g.moveTo(X(10), Y(0.6));
    g.lineTo(X(-4), Y(0.86));
    g.lineTo(X(-24), Y(1.0));
    g.lineTo(X(-30), Y(0.93));
    g.lineTo(X(-24), Y(0.78));
    g.lineTo(X(-21), Y(0.62));
    g.closePath();
    g.fill();
    if (!under && !far) {
      // 翼鏡（青紫の帯と白いふち）
      g.fillStyle = '#3c3fb4';
      g.beginPath();
      g.moveTo(X(-24), Y(0.16));
      g.lineTo(X(-17), Y(0.16));
      g.lineTo(X(-17), Y(0.5));
      g.lineTo(X(-24), Y(0.48));
      g.closePath();
      g.fill();
      g.strokeStyle = '#f4f4f4';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(X(-16.5), Y(0.14));
      g.lineTo(X(-16.5), Y(0.52));
      g.stroke();
    }
    // 羽の筋
    g.strokeStyle = 'rgba(0,0,0,0.16)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 1; i < 5; i++) {
      const u = 0.5 + i * 0.1;
      g.moveTo(X(4 - i * 4), Y(u - 0.06));
      g.lineTo(X(-14 - i * 3), Y(u + 0.06));
    }
    g.stroke();
  }

  function flyBody(g, d) {
    const P = d.male ? DR : HN;
    const th = 0.25 + 0.95 * Math.sin(d.flapPh) * d.flapAmp + (1 - d.flapAmp) * 0.15;
    // 奥の翼
    wing(g, th, true, d.male);
    // 足
    if (d.legs > 0.05) {
      g.strokeStyle = '#e8802a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-6, 8);
      g.lineTo(-6 + 14 * d.legs, 8 + 20 * d.legs);
      g.moveTo(2, 8);
      g.lineTo(2 + 14 * d.legs, 8 + 22 * d.legs);
      g.stroke();
      g.fillStyle = '#e8802a';
      g.beginPath();
      g.ellipse(-6 + 16 * d.legs, 9 + 20 * d.legs, 6 * d.legs, 2.5, 0.4, 0, Math.PI * 2);
      g.ellipse(2 + 16 * d.legs, 9 + 22 * d.legs, 6 * d.legs, 2.5, 0.4, 0, Math.PI * 2);
      g.fill();
    }
    // 胴
    g.beginPath();
    g.moveTo(-52, -2);
    g.quadraticCurveTo(-30, -14, 10, -12);
    g.quadraticCurveTo(34, -10, 38, -2);
    g.quadraticCurveTo(32, 12, 6, 12);
    g.quadraticCurveTo(-30, 12, -52, 2);
    g.closePath();
    const bg = g.createLinearGradient(0, -14, 0, 12);
    bg.addColorStop(0, M.css(M.shade(M.hex(P.back), 1.05)));
    bg.addColorStop(0.5, P.flank);
    bg.addColorStop(1, M.css(M.shade(M.hex(P.flank), 0.8)));
    g.fillStyle = bg;
    g.fill();
    g.fillStyle = P.breast;
    g.beginPath();
    g.moveTo(16, -11);
    g.quadraticCurveTo(36, -9, 38, -2);
    g.quadraticCurveTo(32, 11, 14, 11);
    g.quadraticCurveTo(20, 0, 16, -11);
    g.closePath();
    g.fill();
    // 尾
    g.fillStyle = d.male ? '#eeeae2' : P.tail;
    g.beginPath();
    g.moveTo(-50, -3);
    g.lineTo(-66, 0);
    g.lineTo(-50, 3);
    g.closePath();
    g.fill();
    // 首と頭（前に伸ばす）
    g.fillStyle = d.male ? P.head : P.breast;
    g.beginPath();
    g.moveTo(30, -9);
    g.quadraticCurveTo(46, -12, 56, -10);
    g.lineTo(56, -1);
    g.quadraticCurveTo(46, 0, 34, 4);
    g.closePath();
    g.fill();
    if (d.male) {
      g.strokeStyle = DR.collar;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(40, -11);
      g.lineTo(40, 2);
      g.stroke();
    }
    const hg = g.createRadialGradient(60, -10, 1, 58, -6, 13);
    hg.addColorStop(0, P.headHi);
    hg.addColorStop(1, P.head);
    g.fillStyle = hg;
    g.beginPath();
    g.ellipse(58, -6, 12, 9.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = P.bill;
    g.beginPath();
    g.moveTo(67, -8);
    g.quadraticCurveTo(80, -8, 86, -3);
    g.quadraticCurveTo(78, 0, 67, -1);
    g.closePath();
    g.fill();
    g.fillStyle = '#111';
    g.beginPath();
    g.arc(62, -8, 1.8, 0, Math.PI * 2);
    g.fill();
    // 手前の翼
    wing(g, th, false, d.male);
  }
})();
