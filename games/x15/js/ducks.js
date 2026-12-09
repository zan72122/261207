'use strict';
// White domestic duck (アヒル) and her yellow ducklings.
(function () {
  const X = window.X,
    W = X.W,
    S = X.S;
  const D = (X.Ducks = { list: [] });
  const FY = 0.62;

  function make(kind, x, y) {
    return {
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      face: 1,
      state: 'walk',
      t: Math.random() * 10,
      wph: Math.random() * 6,
      tx: x,
      ty: y,
      wait: 0,
      act: null,
      actT: 0,
      flap: 0,
      bob: Math.random() * 6,
      leader: null,
      wakeT: 0,
      head: 0,
      quackT: 0,
    };
  }

  D.spawn = function (cam) {
    D.list.length = 0;
    const x0 = Math.min(cam.vx0 - 60, 40);
    const mom = make('mom', x0, 820);
    mom.tx = 330;
    mom.ty = 790;
    D.list.push(mom);
    let lead = mom;
    for (let i = 0; i < 4; i++) {
      const c = make('chick', x0 - 50 - i * 34, 830 + (i % 2) * 8);
      c.leader = lead;
      c.gap = i === 0 ? 64 : 38;
      D.list.push(c);
      lead = c;
    }
    D.mom = mom;
  };

  function inWater(d) {
    return S.depthAt(d.x, d.y) > (d.kind === 'mom' ? 0.18 : 0.12);
  }
  function pickSwimTarget(d) {
    const Hh = W.hollow;
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2,
        r = Math.sqrt(Math.random()) * 0.75;
      const x = Hh.cx + Math.cos(a) * Hh.rx * r,
        y = Hh.cy + Math.sin(a) * Hh.ry * r;
      if (S.depthAt(x, y) > 0.7) {
        d.tx = x;
        d.ty = y;
        return;
      }
    }
  }

  D.tap = function (x, y) {
    let best = null,
      bd = 70;
    for (const d of D.list) {
      const dd = Math.hypot(d.x - x, (d.y - 14 - y) * 1.2);
      if (dd < bd) {
        bd = dd;
        best = d;
      }
    }
    if (!best) return false;
    if (best.kind === 'mom') {
      best.flap = 1.2;
      if (X.Audio) {
        X.Audio.quack();
        X.Audio.flap();
      }
      for (let i = 0; i < 12; i++) X.Props.drop(best.x + X.R(-20, 20), best.y, 10, X.R(-80, 80), X.R(-30, 30), X.R(80, 220), 1.6, 'drop');
      X.G.addRipple(best.x, best.y, 1);
    } else {
      best.flap = 0.6;
      best.vz = 1;
      if (X.Audio) X.Audio.peep();
      X.G.addRipple(best.x, best.y, 0.5);
    }
    // ducklings gather around their mother
    for (const d of D.list) if (d.kind === 'chick') d.hurry = 2.5;
    return true;
  };

  D.update = function (dt, G) {
    const pellets = G.pellets || [];
    for (const d of D.list) {
      d.t += dt;
      d.flap = Math.max(0, d.flap - dt);
      d.quackT -= dt;
      d.hurry = Math.max(0, (d.hurry || 0) - dt);
      const wet = inWater(d);
      if (d.state === 'walk' && wet && S.depthAt(d.x, d.y) > 0.3) d.state = 'swim';
      if (d.state === 'swim' && !wet) d.state = 'walk';
      let tx = d.tx,
        ty = d.ty,
        sp;
      if (d.kind === 'mom') {
        // food?
        let tgt = null,
          bd = 320;
        for (const p of pellets) {
          if (p.state !== 'float') continue;
          const dd = Math.hypot(p.x - d.x, p.y - d.y);
          if (dd < bd) {
            bd = dd;
            tgt = p;
          }
        }
        if (d.state === 'walk') {
          sp = 84;
          if (Math.hypot(tx - d.x, ty - d.y) < 10) {
            // keep heading into the pond
            tx = d.tx = W.hollow.cx - 120;
            ty = d.ty = W.hollow.cy + 20;
          }
        } else {
          sp = 26;
          if (tgt) {
            tx = tgt.x;
            ty = tgt.y;
            sp = 55;
            if (bd < 12) {
              tgt.state = 'eaten';
              G.addRipple(tgt.x, tgt.y, 0.5);
              if (X.Audio && d.quackT < 0) {
                X.Audio.quack();
                d.quackT = 3;
              }
            }
          } else {
            d.wait -= dt;
            if (d.act) {
              d.actT -= dt;
              sp = 0;
              if (d.actT <= 0) d.act = null;
            } else if (Math.hypot(tx - d.x, ty - d.y) < 14 || d.wait < -12) {
              const r = Math.random();
              if (r < 0.3) {
                d.act = 'dabble';
                d.actT = 2.2;
                G.addRipple(d.x, d.y, 0.6);
              } else if (r < 0.5) {
                d.act = 'preen';
                d.actT = 2.5;
              } else if (r < 0.6 && X.Audio && d.quackT < 0) {
                X.Audio.quack();
                d.quackT = 6;
              }
              pickSwimTarget(d);
              d.wait = 0;
            }
          }
        }
      } else {
        // duckling: follow the one in front, or a nearby pellet
        const L = d.leader;
        let tgt = null,
          bd = 140;
        if (d.state === 'swim')
          for (const p of pellets) {
            if (p.state !== 'float') continue;
            const dd = Math.hypot(p.x - d.x, p.y - d.y);
            if (dd < bd) {
              bd = dd;
              tgt = p;
            }
          }
        if (tgt && d.hurry <= 0) {
          tx = tgt.x;
          ty = tgt.y;
          sp = 50;
          if (bd < 8) {
            tgt.state = 'eaten';
            G.addRipple(tgt.x, tgt.y, 0.35);
            if (X.Audio) X.Audio.peep();
          }
        } else {
          const lx = L.x - Math.cos(Math.atan2(L.vy, L.vx || 0.001)) * d.gap,
            ly = L.y - Math.sin(Math.atan2(L.vy, L.vx || 0.001)) * d.gap * FY;
          tx = lx;
          ty = ly;
          const dd = Math.hypot(tx - d.x, ty - d.y);
          sp = d.state === 'walk' ? Math.min(90, dd * 2.2) : Math.min(70, dd * 1.6);
          if (d.hurry > 0) sp *= 1.5;
          if (Math.random() < dt * 0.15 && X.Audio && G.phase === 'pond') X.Audio.peep();
        }
      }
      // steering
      const dx = tx - d.x,
        dy = ty - d.y;
      const dist = Math.hypot(dx, dy);
      let vx = 0,
        vy = 0;
      if (dist > 2 && sp > 0) {
        vx = (dx / dist) * sp;
        vy = (dy / dist) * sp;
      }
      // in water, keep away from the shore
      if (d.state === 'swim') {
        const e = 14;
        const gx = S.depthAt(d.x + e, d.y) - S.depthAt(d.x - e, d.y);
        const gy = S.depthAt(d.x, d.y + e) - S.depthAt(d.x, d.y - e);
        const dep = S.depthAt(d.x, d.y);
        if (dep < 0.45) {
          vx += gx * 120;
          vy += gy * 120;
        }
        // drift with the current
        const v = S.velAt(d.x, d.y, [0, 0]);
        vx += v[0] * 0.15;
        vy += v[1] * 0.15;
      }
      const k = Math.min(1, dt * (d.state === 'swim' ? 2 : 6));
      d.vx += (vx - d.vx) * k;
      d.vy += (vy - d.vy) * k;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (Math.abs(d.vx) > 4) d.face = d.vx > 0 ? 1 : -1;
      const speed = Math.hypot(d.vx, d.vy);
      d.wph += dt * (d.state === 'walk' ? speed * 0.22 + 2 : 2);
      d.bob += dt * 2.2;
      if (d.state === 'swim' && speed > 8) {
        d.wakeT -= dt;
        if (d.wakeT <= 0) {
          d.wakeT = d.kind === 'mom' ? 0.55 : 0.8;
          G.addRipple(d.x - d.vx * 0.05, d.y, d.kind === 'mom' ? 0.35 : 0.2);
          S.bump(d.x, d.y, 0.02);
        }
      }
    }
  };

  // ---------- drawing ----------
  function drawMom(ctx, d, swim) {
    const t = d.t;
    const dab = d.act === 'dabble' ? Math.sin(Math.min(1, (2.2 - d.actT) / 0.4) * Math.PI * 0.5) * (d.actT > 0.4 ? 1 : d.actT / 0.4) : 0;
    const preen = d.act === 'preen' ? 1 : 0;
    const waddle = swim ? 0 : Math.sin(d.wph) * 0.1;
    ctx.save();
    ctx.rotate(waddle + dab * 1.05);
    // legs (walking)
    if (!swim) {
      for (const s of [0, Math.PI]) {
        const lx = Math.sin(d.wph + s) * 5,
          ly = -Math.max(0, Math.cos(d.wph + s)) * 3;
        ctx.strokeStyle = '#e98f1e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-2 + lx * 0.3, -12);
        ctx.lineTo(lx, ly - 1);
        ctx.stroke();
        ctx.fillStyle = '#f2a02c';
        ctx.beginPath();
        ctx.moveTo(lx - 3, ly);
        ctx.lineTo(lx + 7, ly - 1);
        ctx.lineTo(lx + 6, ly + 2);
        ctx.lineTo(lx - 2, ly + 2);
        ctx.fill();
      }
    }
    const by = swim ? -6 : -20;
    // tail
    ctx.fillStyle = '#e9e7df';
    ctx.beginPath();
    ctx.moveTo(-22, by - 6);
    ctx.quadraticCurveTo(-34, by - 16, -32, by - 20);
    ctx.quadraticCurveTo(-24, by - 14, -16, by - 10);
    ctx.fill();
    // body
    const g = ctx.createLinearGradient(0, by - 18, 0, by + 14);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#f1efe8');
    g.addColorStop(1, '#c9cdd0');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-30, by - 10);
    ctx.bezierCurveTo(-26, by - 22, 10, by - 22, 20, by - 12);
    ctx.bezierCurveTo(28, by - 4, 24, by + 12, 6, by + 13);
    ctx.bezierCurveTo(-14, by + 14, -28, by + 6, -30, by - 10);
    ctx.fill();
    // wing
    const fl = d.flap > 0 ? Math.sin(d.flap * 40) : 0;
    if (d.flap > 0) {
      ctx.save();
      ctx.translate(-2, by - 10);
      ctx.rotate(-1.2 - fl * 0.5);
      ctx.fillStyle = '#f7f6f1';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14, -10, 34, -2);
      ctx.lineTo(28, 2);
      ctx.lineTo(30, 6);
      ctx.lineTo(22, 6);
      ctx.quadraticCurveTo(10, 8, 0, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(150,150,150,0.5)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = '#e4e3dc';
      ctx.beginPath();
      ctx.moveTo(-20, by - 8);
      ctx.bezierCurveTo(-6, by - 16, 12, by - 12, 14, by - 4);
      ctx.bezierCurveTo(6, by + 4, -12, by + 4, -20, by - 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,160,155,0.6)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.moveTo(-18 + i * 4, by - 4 + i);
        ctx.lineTo(-24 + i * 3, by - 9 + i);
      }
      ctx.stroke();
    }
    // neck + head
    if (dab < 0.7) {
      const nb = [14, by - 10];
      const lean = preen ? -1 : 0;
      const hx = preen ? 2 + Math.sin(t * 6) * 2 : 18 + Math.sin(t * 1.3) * 1.5,
        hy = preen ? by - 16 : by - 34 + Math.sin(d.bob) * 0.8;
      ctx.fillStyle = '#f8f7f2';
      X.limb(ctx, [nb, [hx - 2 + lean * 6, (nb[1] + hy) / 2], [hx, hy]], [16, 11, 13]);
      ctx.fill();
      ctx.save();
      ctx.translate(hx, hy);
      if (preen) ctx.rotate(2.2);
      const hg = ctx.createRadialGradient(-2, -3, 1, 0, 0, 10);
      hg.addColorStop(0, '#ffffff');
      hg.addColorStop(1, '#e3e3dd');
      ctx.fillStyle = hg;
      X.ell(ctx, 0, 0, 9, 8);
      ctx.fill();
      // bill
      const bg = ctx.createLinearGradient(0, -2, 0, 5);
      bg.addColorStop(0, '#ffb43c');
      bg.addColorStop(1, '#e8861a');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(6, -2);
      ctx.quadraticCurveTo(14, -4, 18, 0);
      ctx.quadraticCurveTo(19, 3, 15, 4);
      ctx.quadraticCurveTo(10, 4.5, 6, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,80,10,0.6)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(7, 1);
      ctx.lineTo(17, 1.5);
      ctx.stroke();
      ctx.fillStyle = '#1c1c22';
      X.ell(ctx, 2.5, -2.5, 1.6, 1.8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      X.ell(ctx, 3, -3.2, 0.5, 0.5);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawChick(ctx, d, swim) {
    const waddle = swim ? 0 : Math.sin(d.wph) * 0.14;
    ctx.save();
    ctx.rotate(waddle);
    if (!swim) {
      for (const s of [0, Math.PI]) {
        const lx = Math.sin(d.wph + s) * 3;
        ctx.strokeStyle = '#e58c22';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(lx * 0.3, -6);
        ctx.lineTo(lx, -Math.max(0, Math.cos(d.wph + s)) * 2);
        ctx.stroke();
      }
    }
    const by = swim ? -3 : -10;
    // fluffy body
    const g = ctx.createRadialGradient(-2, by - 6, 1, 0, by, 13);
    g.addColorStop(0, '#fff3a0');
    g.addColorStop(0.6, '#f6d548');
    g.addColorStop(1, '#d9ad26');
    ctx.fillStyle = g;
    X.ell(ctx, 0, by, 11, 8.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,150,0.8)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + (i / 13) * Math.PI;
      const x = Math.cos(a) * 11,
        y = by + Math.sin(a) * 8.5;
      ctx.moveTo(x, y);
      ctx.lineTo(x * 1.12, y + (y - by) * 0.12 - 0.5);
    }
    ctx.stroke();
    // wing nub
    const fl = d.flap > 0 ? Math.sin(d.flap * 50) * 0.6 : 0;
    ctx.fillStyle = '#efc63a';
    X.ell(ctx, -2, by - 1 - fl * 3, 5, 3.4, -0.3 - fl);
    ctx.fill();
    // head
    const hx = 8,
      hy = by - 9 + Math.sin(d.bob * 1.3) * 0.6;
    const hg = ctx.createRadialGradient(hx - 1.5, hy - 2, 0.5, hx, hy, 7);
    hg.addColorStop(0, '#fff6b0');
    hg.addColorStop(1, '#efc83c');
    ctx.fillStyle = hg;
    X.ell(ctx, hx, hy, 6.5, 6);
    ctx.fill();
    ctx.fillStyle = '#f09a2a';
    ctx.beginPath();
    ctx.moveTo(hx + 4.5, hy - 0.5);
    ctx.quadraticCurveTo(hx + 10, hy - 1, hx + 10, hy + 1);
    ctx.quadraticCurveTo(hx + 8, hy + 2.5, hx + 4.5, hy + 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    X.ell(ctx, hx + 1.8, hy - 1.4, 1.2, 1.3);
    ctx.fill();
    ctx.fillStyle = '#fff';
    X.ell(ctx, hx + 2.2, hy - 1.9, 0.4, 0.4);
    ctx.fill();
    ctx.restore();
  }

  D.drawShadows = function (ctx) {
    for (const d of D.list) {
      if (d.state === 'swim') continue;
      X.blob(ctx, d.x + 10, d.y + 1, d.kind === 'mom' ? 42 : 17, d.kind === 'mom' ? 9 : 4.5, 0.35);
    }
  };

  D.draw = function (ctx, d) {
    const swim = d.state === 'swim';
    const bob = swim ? Math.sin(d.bob) * 1.2 : 0;
    const sc = d.kind === 'mom' ? 1.45 : 1.35;
    if (swim) {
      // reflection and contact ring on the water
      ctx.save();
      ctx.translate(d.x, d.y + 2);
      ctx.scale(d.face * sc, -0.55 * sc);
      ctx.globalAlpha = 0.22;
      if (d.kind === 'mom') drawMom(ctx, d, true);
      else drawChick(ctx, d, true);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.2;
      const r = (d.kind === 'mom' ? 30 : 12) * (d.kind === 'mom' ? 1.45 : 1.35);
      X.ell(ctx, d.x, d.y + 1, r + Math.sin(d.bob * 2) * 1.5, r * 0.28);
      ctx.stroke();
      ctx.fillStyle = 'rgba(40,60,50,0.18)';
      X.ell(ctx, d.x + 3, d.y + 2, r * 0.95, r * 0.22);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(d.x, d.y + bob);
    ctx.scale(d.face * sc, sc);
    if (swim) {
      // clip below the water line
      ctx.beginPath();
      ctx.rect(-60, -80, 120, 80 + 1.5);
      ctx.clip();
    }
    if (d.kind === 'mom') drawMom(ctx, d, swim);
    else drawChick(ctx, d, swim);
    ctx.restore();
  };
})();
