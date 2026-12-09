/* ひと蹴りキックボード — 舞う落ち葉・しぶき・波紋 */
'use strict';
(function () {
  const KB = window.KB;
  const { M, C, V } = KB;
  const F = (KB.FX = { leaves: [], drops: [], ripples: [], pRipples: [], foams: [] });
  const rnd = Math.random;

  F.reset = function () {
    F.leaves.length = 0;
    F.drops.length = 0;
    F.ripples.length = 0;
    F.pRipples.length = 0;
    F.foams.length = 0;
    F.prefilled = false;
  };

  // 風（左向き）：世界の時間で変化
  F.wind = function (wt) {
    return -40 - 34 * (0.5 + 0.5 * M.noise(wt * 0.21 + 3.1)) - 18 * M.noise(wt * 0.9);
  };

  function screenTopY(z) {
    // その奥行きで画面のいちばん上にあたる世界のy
    return V.camY + (0 - V.hy) / V.k(z);
  }

  function newLeaf(z, x, y) {
    const li = (rnd() * 10) | 0;
    return {
      x,
      y,
      z,
      vx: 0,
      vy: 60,
      ph: rnd() * 6.28,
      phs: 1.6 + rnd() * 1.8,
      amp: 50 + rnd() * 70,
      rot: rnd() * 6.28,
      rots: (rnd() - 0.5) * 2.2,
      flip: rnd() * 6.28,
      flips: 2 + rnd() * 4,
      vt: 85 + rnd() * 70,
      li,
      s: 34 + rnd() * 16,
      ground: false,
      kicked: false,
      gT: 0,
    };
  }

  F.spawnLeaf = function (near, anywhere) {
    let z;
    if (near) z = 0.3 + rnd() * 0.5;
    else z = 0.95 + Math.pow(rnd(), 1.5) * 2.4;
    const [xa, xb] = V.xRange(z, 80);
    const top = screenTopY(z);
    const ground = C.ground(V.camX, z);
    let x;
    let y;
    if (anywhere) {
      x = M.lerp(xa, xb, rnd());
      y = M.lerp(top, ground - 40, rnd());
    } else if (rnd() < 0.55) {
      x = M.lerp(xa, xb + (xb - xa) * 0.3, rnd());
      y = top - 40 - rnd() * 80;
    } else {
      x = xb + 20 + rnd() * 100;
      y = M.lerp(top, ground - 80, rnd() * 0.8);
    }
    F.leaves.push(newLeaf(z, x, y));
  };

  F.kickLeaf = function (l, speed) {
    // 地面の葉を蹴り上げる
    const L = newLeaf(l.z, l.x, C.ground(l.x, l.z) - 2);
    const sp = M.clamp(speed, 0.4, 2.2);
    L.vy = -(220 + rnd() * 420) * sp;
    L.vx = (-120 - rnd() * 300) * sp + 60;
    L.rots = (rnd() - 0.5) * 9;
    L.flips = 6 + rnd() * 8;
    L.li = l.li;
    L.s = l.s * 1.05;
    L.kicked = true;
    L.z = M.clamp(l.z + (rnd() - 0.6) * 0.06, 0.88, 1.12);
    F.leaves.push(L);
  };

  F.splash = function (x, y, z, n, power, spread, dirX) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * spread;
      const sp = power * (0.35 + rnd() * 0.75);
      F.drops.push({
        x: x + (rnd() - 0.5) * 40,
        y: y - rnd() * 6,
        z: z + (rnd() - 0.5) * 0.04,
        vx: Math.cos(a) * sp + (dirX || 0) * (0.3 + rnd() * 0.7),
        vy: Math.sin(a) * sp,
        vz: (rnd() - 0.5) * 0.25,
        r: 1.6 + Math.pow(rnd(), 2) * 5,
        px: 0,
        py: 0,
      });
    }
    if (F.drops.length > 700) F.drops.splice(0, F.drops.length - 700);
  };

  F.ripple = function (x, z, size, strength) {
    F.ripples.push({ x, z, r: size * 0.2, vr: 90 + size * 0.5, life: 0, max: 2.2 + size / 120, s: strength || 1 });
    if (F.ripples.length > 120) F.ripples.shift();
  };
  // 水面の白い泡（飛び立ち・着水）
  F.foam = function (x, z, size) {
    F.foams.push({ x, z, r: size, life: 0, max: 1.6 });
    if (F.foams.length > 40) F.foams.shift();
  };
  F.puddleRipple = function (u, strength) {
    F.pRipples.push({ u, r: 4, life: 0, s: strength || 1 });
    if (F.pRipples.length > 30) F.pRipples.shift();
  };

  F.update = function (dtw, st) {
    const wind = F.wind(st.worldTime);
    st.wind = wind;
    // 落ち葉の補充
    let near = 0;
    let mid = 0;
    for (const l of F.leaves) {
      if (l.ground || l.kicked) continue;
      if (l.z < 0.85) near++;
      else mid++;
    }
    if (!F.prefilled) {
      for (let i = 0; i < 6; i++) F.spawnLeaf(true, true);
      for (let i = 0; i < 26; i++) F.spawnLeaf(false, true);
      F.prefilled = true;
    }
    const rate = dtw * 1.6;
    if (near < 6 && rnd() < rate * (6 - near) * 0.5) F.spawnLeaf(true, false);
    if (mid < 30 && rnd() < rate * (30 - mid) * 0.35) F.spawnLeaf(false, false);

    // 葉の運動（世界の時間）
    for (let i = F.leaves.length - 1; i >= 0; i--) {
      const l = F.leaves[i];
      if (l.ground) {
        l.gT += dtw;
        const [xa] = V.xRange(l.z, 300);
        if (l.x < xa - 400 || l.gT > 60) F.leaves.splice(i, 1);
        continue;
      }
      l.ph += l.phs * dtw;
      l.flip += l.flips * dtw;
      l.rot += l.rots * dtw;
      if (l.kicked) {
        // 蹴り上げ直後は重力＋空気抵抗、だんだん普通の舞い方へ
        l.vy += 900 * dtw;
        const drag = Math.min(1, 2.2 * dtw);
        l.vx += (wind - l.vx) * drag * 0.6;
        if (l.vy > l.vt) {
          l.kicked = false;
          l.flips *= 0.5;
          l.rots *= 0.4;
        }
      } else {
        const tvx = wind + l.amp * Math.cos(l.ph);
        const tvy = l.vt * (0.55 + 0.7 * Math.abs(Math.sin(l.ph)));
        const k = Math.min(1, 3 * dtw);
        l.vx += (tvx - l.vx) * k;
        l.vy += (tvy - l.vy) * k;
      }
      l.x += l.vx * dtw;
      l.y += l.vy * dtw;
      const inPond = C.inPond(l.x, l.z);
      const gy = inPond ? C.WATER : C.ground(l.x, l.z);
      if (l.y >= gy) {
        l.y = gy;
        l.ground = true;
        l.gT = 0;
        if (inPond) F.ripple(l.x, l.z, 40, 0.5);
      }
      const [xa, xb] = V.xRange(l.z, 400);
      if (l.x < xa - 600 || l.x > xb + 1200) F.leaves.splice(i, 1);
    }
    if (F.leaves.length > 220) F.leaves.splice(0, F.leaves.length - 220);

    // しぶき
    for (let i = F.drops.length - 1; i >= 0; i--) {
      const d = F.drops[i];
      d.px = d.x;
      d.py = d.y;
      d.vy += 2100 * dtw;
      d.vx *= 1 - 0.4 * dtw;
      d.x += d.vx * dtw;
      d.y += d.vy * dtw;
      d.z += d.vz * dtw;
      const inPond = C.inPond(d.x, d.z);
      const gy = inPond ? C.WATER : C.ground(d.x, d.z);
      if (d.vy > 0 && d.y >= gy) {
        if (inPond && d.r > 4 && rnd() < 0.18) F.ripple(d.x, d.z, 14 + d.r * 3, 0.45);
        F.drops.splice(i, 1);
      }
    }
    // 波紋
    for (let i = F.ripples.length - 1; i >= 0; i--) {
      const r = F.ripples[i];
      r.life += dtw;
      r.r += r.vr * dtw * (1 - (r.life / r.max) * 0.6);
      if (r.life > r.max) F.ripples.splice(i, 1);
    }
    for (let i = F.foams.length - 1; i >= 0; i--) {
      const f = F.foams[i];
      f.life += dtw;
      if (f.life > f.max) F.foams.splice(i, 1);
    }
    for (let i = F.pRipples.length - 1; i >= 0; i--) {
      const r = F.pRipples[i];
      r.life += dtw;
      r.r += 60 * dtw;
      if (r.life > 1.6) F.pRipples.splice(i, 1);
    }
  };

  // 画面に描くもの（奥行きで並べる）
  F.collect = function (list, st) {
    for (const l of F.leaves) list.push({ z: l.z - 0.0005, o: l, d: drawLeaf });
    for (const d of F.drops) list.push({ z: d.z, o: d, d: drawDrop });
  };

  function drawLeaf(g, l, st) {
    const A = KB.A;
    const k = V.k(l.z);
    const px = V.sx(l.x, l.z);
    const py = V.sy(l.y, l.z);
    const s = l.s * k;
    if (px < -s || px > V.W + s || py < -s || py > V.H + s) return;
    const lf = A.leaves[l.li];
    if (l.ground) {
      KB.Scene.drawFlatLeaf(g, l.x, l.z, l.li, l.rot, l.s, false, 0);
      return;
    }
    const c = Math.cos(l.flip);
    const back = c < 0;
    const blur = l.z < 0.55;
    const img = blur ? (back ? lf.blurBack : lf.blur) : back ? lf.back : lf.img;
    g.save();
    g.translate(px, py);
    g.rotate(l.rot);
    g.scale(0.12 + 0.88 * Math.abs(c), 1);
    if (blur) g.globalAlpha = 0.92;
    g.drawImage(img, -s * 0.5, -s * 0.5, s, s);
    g.restore();
  }

  function drawDrop(g, d, st) {
    const k = V.k(d.z);
    const px = V.sx(d.x, d.z);
    const py = V.sy(d.y, d.z);
    if (px < -20 || px > V.W + 20 || py < -20 || py > V.H + 20) return;
    const r = Math.max(1.2, d.r * k);
    // 時間が速いほど尾を引く（止まるとまん丸）
    const blurT = (1 / 60) * Math.min(st.ts, 2.2) * 1.4;
    const ex = px + d.vx * blurT * k;
    const ey = py + d.vy * blurT * k;
    const len = Math.hypot(ex - px, ey - py);
    if (len > r * 0.6) {
      g.strokeStyle = 'rgba(215,232,242,0.5)';
      g.lineWidth = r * 1.1;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(ex, ey);
      g.stroke();
    } else {
      g.fillStyle = 'rgba(190,215,228,0.55)';
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(240,250,255,0.5)';
      g.lineWidth = Math.max(0.8, r * 0.25);
      g.beginPath();
      g.arc(px, py, r * 0.85, 2.2, 4.2);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.95)';
      g.beginPath();
      g.arc(px + r * 0.3, py - r * 0.35, r * 0.3, 0, Math.PI * 2);
      g.fill();
    }
  }

  F.drawRipples = function (g, st) {
    const A = KB.A;
    for (const f of F.foams) {
      const k = V.k(f.z);
      const cx = V.sx(f.x, f.z);
      const cy = V.sy(C.WATER, f.z);
      const t = f.life / f.max;
      const r = f.r * (0.6 + t * 0.9) * k;
      const ry = r * M.clamp((C.WATER - V.camY) / (C.ZU * f.z), 0.12, 0.6);
      g.globalAlpha = (1 - t) * 0.85;
      g.drawImage(A.blobLight, cx - r, cy - ry, r * 2, ry * 2);
      g.globalAlpha = (1 - t) * 0.6;
      g.drawImage(A.blobLight, cx - r * 0.5, cy - ry * 0.5 - r * 0.12, r, ry);
    }
    g.globalAlpha = 1;
    g.lineWidth = Math.max(1, 1.6 * V.S);
    for (const r of F.ripples) {
      const k = V.k(r.z);
      const cx = V.sx(r.x, r.z);
      if (cx < -500 || cx > V.W + 500) continue;
      const yN = V.sy(C.WATER, Math.max(0.3, r.z - r.r / C.ZU));
      const yF = V.sy(C.WATER, r.z + r.r / C.ZU);
      const cy = (yN + yF) * 0.5;
      const rx = r.r * k;
      const ry = Math.max(0.5, (yN - yF) * 0.5);
      const a = (1 - r.life / r.max) * 0.55 * r.s;
      g.strokeStyle = `rgba(245,250,250,${a})`;
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = `rgba(30,50,55,${a * 0.5})`;
      g.beginPath();
      g.ellipse(cx, cy + ry * 0.15, rx * 0.92, ry * 0.92, 0, 0, Math.PI * 2);
      g.stroke();
    }
  };

  F.drawPuddleRipples = function (g, st, cx, cy, w, h) {
    if (!F.pRipples.length) return;
    g.save();
    g.beginPath();
    g.ellipse(cx, cy, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    g.clip();
    g.lineWidth = Math.max(1, 1.4 * V.S);
    for (const r of F.pRipples) {
      const a = (1 - r.life / 1.6) * 0.6 * r.s;
      const x = cx + r.u * w * 0.5;
      const rx = r.r * V.k(1);
      g.strokeStyle = `rgba(255,255,255,${a})`;
      g.beginPath();
      g.ellipse(x, cy, rx, rx * 0.25, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  };
})();
