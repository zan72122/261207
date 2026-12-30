/* ガラスびんと、本当に積もる音の粒。計算はびんの足もとを原点にして解き、描く時に pos へ運ぶ。 */
var Jar = (() => {
  'use strict';
  const R = .15, MAX = 90, H = 1 / 120, G = -13, VMAX = 9, HOT = .5;
  // 内がわの線 [半径,高さ]。底の中心から口のふちまで。粒はこの線から R だけ離れる
  const IN = [[0, .21], [.5, .225], [.64, .29], [.735, .44], [.785, .67], [.797, .95], [.782, 1.2], [.735, 1.44], [.655, 1.64], [.585, 1.78], [.55, 1.9], [.54, 2.02], [.545, 2.22], [.57, 2.33]];
  const OUT = [[0, .1], [.52, .1], [.63, .13], [.75, .24], [.83, .42], [.868, .66], [.875, .95], [.857, 1.22], [.805, 1.47], [.725, 1.67], [.65, 1.81], [.612, 1.92], [.605, 2.03], [.63, 2.11], [.69, 2.16], [.718, 2.24], [.70, 2.33], [.64, 2.385], [.6, 2.375]];
  // 粒が何割たまると表面がどの高さか（measure/jar.mjs で測った値）。輪を「数」に合う高さへ置くため
  const FILL = [.21, .53, .77, .91, 1.07, 1.24, 1.42, 1.59];
  /** 角ばった線を、なめらかな線に直す（見た目用。口のふちの丸みが折れて見えるのを防ぐ） */
  const smooth = L => L.flatMap((p, i) => i === L.length - 1 ? [p] : [0, 1 / 3, 2 / 3].map(t => { const a = L[Math.max(0, i - 1)], b = L[i + 1], c = L[Math.min(L.length - 1, i + 2)]; return [0, 1].map(k => .5 * (2 * p[k] + (b[k] - a[k]) * t + (2 * a[k] - 5 * p[k] + 4 * b[k] - c[k]) * t * t + (3 * p[k] - a[k] - 3 * b[k] + c[k]) * t * t * t)); }));
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  let n = 0, P = [], pos = [4.1, 0, -1.7], up = null, acc = 0, ring = null, joy = 0, sq = 0, sv = 0, ang = 0, seq = 0;
  const wall = { d: 0, nx: 0, ny: 0 };
  /** 内がわの線までの距離と、内へ押す向き（半径・高さの2次元） */
  const near = (q, y) => {
    let best = 1e9, bx = 0, by = 0, s = 1;
    for (let i = 1; i < IN.length; i++) {
      const a = IN[i - 1], b = IN[i], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((q - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey)), dx = q - a[0] - ex * t, dy = y - a[1] - ey * t, d = dx * dx + dy * dy;
      if (d < best) { best = d; bx = dx; by = dy; s = ex * dy - ey * dx >= 0 ? 1 : -1; }
    }
    const l = Math.sqrt(best) || 1e-9; wall.d = l * s; wall.nx = bx / l * s; wall.ny = by / l * s;
  };
  const wake = b => { b.nap = false; b.still = 0; };
  const land = (b, v) => { b.in = true; b.hot = 1; const s = clamp(v / 6, .08); sv -= s * .5; J.onLand && J.onLand(s, n); };
  function sub() {
    for (let i = 0; i < n; i++) {
      const b = P[i]; b.ox = b.x; b.oy = b.y; b.oz = b.z; if (b.nap) continue;
      b.vy += G * H; const v = Math.hypot(b.vx, b.vy, b.vz), k = v > VMAX ? VMAX / v : 1; b.vx *= k; b.vy *= k; b.vz *= k; b.x += b.vx * H; b.y += b.vy * H; b.z += b.vz * H; b.bx = b.by = b.bz = b.k = 0;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = P[i], b = P[j]; if (a.nap && b.nap) continue;
        const dy = b.y - a.y; if (dy > 2 * R || dy < -2 * R) continue; const dx = b.x - a.x; if (dx > 2 * R || dx < -2 * R) continue;
        const dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= 4 * R * R) continue;
        const d = Math.sqrt(d2) || 1e-6, nx = dx / d, ny = dy / d, nz = dz / d, vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny + (a.vz - b.vz) * nz;
        if (it === 0 && vn > .5) {
          // 強く当たった時だけ、眠っている粒を起こす。そっと触れただけで起こすと山がいつまでも眠らない
          if (a.nap) wake(a); if (b.nap) wake(b);
          const e = .32 * vn * .5; a.bx -= e * nx; a.by -= e * ny; a.bz -= e * nz; b.bx += e * nx; b.by += e * ny; b.bz += e * nz;
          if (!a.in) land(a, vn); if (!b.in) land(b, vn);
        }
        const wa = a.nap ? 0 : 1, wb = b.nap ? 0 : 1, w = wa + wb, c = Math.min(2 * R - d, .02) / w;
        a.x -= nx * c * wa; a.y -= ny * c * wa; a.z -= nz * c * wa; b.x += nx * c * wb; b.y += ny * c * wb; b.z += nz * c * wb;
        a.k++; b.k++;
        // すべりは、ごくわずかだけ止める。強いと、玉が転がり落ちずに塔のように積もる
        let tx = (b.x - b.ox) - (a.x - a.ox), ty = (b.y - b.oy) - (a.y - a.oy), tz = (b.z - b.oz) - (a.z - a.oz); const tn = tx * nx + ty * ny + tz * nz; tx -= tn * nx; ty -= tn * ny; tz -= tn * nz;
        const f = .012 / w; a.x += tx * f * wa; a.y += ty * f * wa; a.z += tz * f * wa; b.x -= tx * f * wb; b.y -= ty * f * wb; b.z -= tz * f * wb;
      }
      for (let i = 0; i < n; i++) {
        const b = P[i]; if (b.nap) continue; const q = Math.hypot(b.x, b.z), ux = q > 1e-6 ? b.x / q : 1, uz = q > 1e-6 ? b.z / q : 0;
        // 口より上は、見えない筒で口の中へ寄せる。外へこぼれた粒は数が合わなくなるため
        if (b.y > 2.33) { const m = .57 - R - .02; if (q > m) { b.x = ux * m; b.z = uz * m; } continue; }
        near(q, b.y); if (wall.d >= R) continue;
        const nx = ux * wall.nx, ny = wall.ny, nz = uz * wall.nx, c = R - wall.d, vn = -(b.vx * nx + b.vy * ny + b.vz * nz);
        if (it === 0 && vn > .5) { const e = .3 * vn; b.bx += e * nx; b.by += e * ny; b.bz += e * nz; if (!b.in && b.y < 1.7) land(b, vn); }
        b.x += nx * c; b.y += ny * c; b.z += nz * c;
        const mx = b.x - b.ox, my = b.y - b.oy, mz = b.z - b.oz, mn = mx * nx + my * ny + mz * nz; b.x -= (mx - mn * nx) * .012; b.y -= (my - mn * ny) * .012; b.z -= (mz - mn * nz) * .012; b.k++;
      }
    }
    for (let i = 0; i < n; i++) {
      const b = P[i]; if (b.nap) continue; b.vx = (b.x - b.ox) / H * .998 + b.bx; b.vy = (b.y - b.oy) / H * .998 + b.by; b.vz = (b.z - b.oz) / H * .998 + b.bz;
      if (Math.hypot(b.x - b.ax, b.y - b.ay, b.z - b.az) > .012) {
        // 動いた粒に乗っていた粒も起こす。支えが抜けたまま宙で眠るのを防ぐ
        for (let j = 0; j < n; j++) { const o = P[j]; if (o.nap && o.y > b.ay && Math.hypot(o.x - b.ax, o.y - b.ay, o.z - b.az) < 2 * R + .012) wake(o); }
        b.ax = b.x; b.ay = b.y; b.az = b.z; b.still = 0;
      } else if ((b.still += H) > (b.k > 8 ? .3 : 1.5)) // 支えが3つ以上（4回の見直しで9以上）なら早く眠る。1つの玉の上で止まりかけた玉は、転がるのを待つ
       { b.nap = true; b.in = true; b.vx = b.vy = b.vz = 0; }
    }
  }
  const at = (T, y) => { for (let i = 1; i < T.length; i++) if (T[i][1] >= y && T[i][1] > T[i - 1][1]) return lerp(T[i - 1][0], T[i][0], clamp((y - T[i - 1][1]) / (T[i][1] - T[i - 1][1]))); return T[T.length - 1][0]; };
  const level = g => { const k = clamp(g) * (FILL.length - 1), i = Math.min(FILL.length - 2, k | 0); return lerp(FILL[i], FILL[i + 1], k - i); };
  const J = {
    R, MAX, IN, onLand: null, level,
    get count() { return n; }, get mouth() { return [pos[0], pos[1] + 2.55, pos[2]]; }, get beads() { return P; }, get awake() { return P.filter(b => !b.nap).length; },
    build() {
      const star = Mesh().mat({ color: '#ffd23e', rough: .25, metal: .7, emit: .15 }); // 輪の前につける星のかざり。「ここまで」の目じるし
      for (const s of [1, -1]) for (let i = 0; i < 10; i++) { const p = k => { const a = Math.PI / 5 * k, r = k % 2 ? .075 : .16; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }, a = p(i), b = p(i + 1); s > 0 ? star.tri([0, 0, .055], b, a) : star.tri([0, 0, -.03], a, b); }
      const bow = Mesh().mat({ color: '#ef7d6b', rough: .75, pat: 2 }).save().move(0, 1.965, 0).turn('x', Math.PI / 2).torus(.625, .035, Math.PI * 2, 40, 8).load().save().move(0, 1.965, .665);
      for (const s of [1, -1]) bow.save().turn('z', s * .35).move(s * .13, 0, 0).scale(1, .62, .45).torus(.1, .035, Math.PI * 2, 20, 8).load().tube([[0, 0, 0], [s * .05, -.1, .015], [s * .1, -.2, 0]], k => .034 - .012 * k, 8);
      bow.sphere(.05, 12).load();
      up = {
        glass: GL.mesh(Mesh().mat({ color: '#dff3fb', rough: .04 }).lathe(smooth([...OUT, ...[...IN].reverse()]), 64).build(), { glass: true }),
        dish: GL.mesh(Mesh().mat({ color: '#d9a066', rough: .5, pat: 1 }).lathe([[0, 0], [.72, 0], [.8, .02], [.83, .06], [.8, .1], [.74, .11], [.7, .09], [0, .085]], 40).build()),
        ring: GL.mesh(Mesh().mat({ color: '#ffc936', rough: .22, metal: .8, emit: .12 }).turn('x', Math.PI / 2).torus(1, .042, Math.PI * 2, 56, 10).build()),
        star: GL.mesh(star.build()), bow: GL.mesh(bow.build()),
      };
    },
    /** 粒を1つ入れる。場所は世界の座標。いっぱいの時は、底の見えない粒と入れかえる */
    drop(o = {}) {
      if (n >= MAX) { let k = 0, m = 1e9; for (let i = 0; i < n; i++) { const b = P[i], s = b.y * 3 + Math.hypot(b.x, b.z); if (s < m) { m = s; k = i; } } P.splice(k, 1); n--; P.forEach(wake); }
      const m = J.mouth, x = (o.x ?? m[0]) - pos[0], y = Math.max(2.4, (o.y ?? m[1]) - pos[1]), z = (o.z ?? m[2]) - pos[2], a = ++seq * 2.39996, j = .03 + seq % 5 * .02; // 少しずらす。真上や1枚の面の中だけで落とすと、塔や壁のように積もる
      const bx = x + Math.sin(a) * j, bz = z + Math.cos(a) * j, k = Math.min(1, .4 / (Math.hypot(bx, bz) || 1));
      P.push({ x: bx * k, y, z: bz * k, vx: o.vx || 0, vy: o.vy ?? -1, vz: o.vz || 0, c: o.c || [1, 1, 1], ax: 9, ay: 9, az: 9, ox: 0, oy: 0, oz: 0, bx: 0, by: 0, bz: 0, still: 0, k: 0, nap: false, in: false, hot: 0 }); n = P.length;
    },
    step(dt) {
      dt = clamp(dt || 0, 0, .1); acc += dt;
      while (acc >= H) { acc -= H; let any = false; for (let i = 0; i < n; i++) if (!P[i].nap) { any = true; break; } if (any) sub(); else { acc = 0; break; } }
      for (let i = 0; i < n; i++) if (P[i].hot > 0) P[i].hot = Math.max(0, P[i].hot - dt / HOT);
      for (let k = dt; k > 0; k -= .016) { const h = Math.min(k, .016); sv += (-260 * sq - 16 * sv) * h; sq += sv * h; }
      joy = Math.max(0, joy - dt * 1.1); ang += dt * .9; if (ring) { const k = 1 - Math.exp(-dt * 5); ring.g += (ring.to - ring.g) * k; }
    },
    /** びんをつついた時。粒が小さくはねる（強さ 0〜1） */
    poke(s = .5) { sv -= s * 1.4; P.forEach((b, i) => { wake(b); b.vy += (1.4 + (i * 37 % 10) * .16) * s * 1.3; b.vx += Math.sin(i * 2.4) * .5 * s; b.vz += Math.cos(i * 2.4) * .5 * s; }); },
    draw({ t = 0, goal = 0, full = 0, pos: p } = {}) {
      if (p) pos = p; if (!ring) ring = { g: goal, to: goal }; if (goal !== ring.to) { if (goal > ring.to) joy = 1; ring.to = goal; }
      const y = 1 + clamp(sq, -.1, .1), s = 1 - clamp(sq, -.1, .1) * .5, m = M4.trs(pos[0], pos[1], pos[2], 0, 0, 0, s, y, s), pulse = .5 + .5 * Math.sin(t * 3.2);
      GL.draw(up.dish, M4.trs(...pos)); GL.draw(up.bow, m);
      for (let i = 0; i < n; i++) { const b = P[i]; GL.ball({ x: pos[0] + b.x * s, y: pos[1] + b.y * y, z: pos[2] + b.z * s, r: R, c: b.c, glow: b.hot * b.hot * .7 + full * (.22 + .2 * Math.sin(t * 5 + i * 1.7)) }); }
      if (goal > 0) {
        const near = clamp(n / Math.max(1, goal * MAX)), happy = near * near, gl = Math.max(joy, happy * (.35 + .45 * pulse), full), h = level(ring.g), r = at(OUT, h) + .03, rm = M4.mul(m, M4.trs(0, h, 0, 0, 0, 0, r * (1 + joy * .06)));
        GL.draw(up.ring, rm, { glow: gl }); GL.draw(up.star, M4.mul(m, M4.trs(0, h, r + .05, -.12, Math.sin(t * 2.1) * .12 * near, Math.sin(t * 6) * .16 * Math.max(joy, happy * .5), 1 + joy * .5 + happy * .12 * pulse)), { glow: gl });
        // 輪のまわりを光が走る。線に近づくほど数がふえる
        const k = Math.round(1 + near * 4 + joy * 6 + full * 3);
        for (let i = 0; i < k; i++) { const a = ang * (1 + near) + i * Math.PI * 2 / k, c = Math.cos(a), w = clamp(c * 1.5 + .4); if (w > 0) GL.spark({ x: pos[0] + Math.sin(a) * (r + .06), y: pos[1] + h * y, z: pos[2] + c * (r + .06), size: .09 + .13 * gl, c: [1, .82, .35], a: w * (.25 + .75 * Math.max(near, joy)), kind: 1 }); }
        const w = .4 + (1 - joy) * 1.1; if (joy > 0) GL.spark({ x: pos[0], y: pos[1] + Math.max(h, w), z: pos[2] + .9, size: w, c: [1, .8, .3], a: joy * .6, kind: 2 });
      }
      GL.draw(up.glass, m, { glow: full * .06, tint: [1 + full * .2, 1 + full * .08, 1] });
      if (full > 0) {
        for (const [y, r, a, z] of [[1.25, 1.25, .08, .9], [1.3, 1.3, .55, -.9], [2.1, 1.9, .25, -.9]]) GL.spark({ x: pos[0], y: pos[1] + y, z: pos[2] + z, size: r, c: [1, .74, .34], a: full * (a + .1 * pulse) * (n ? 1 : .25), kind: 0 }); // 床の下へ出る大きさにすると、床の線で光が切れて見える。強い光はびんの後ろに置き、粒の色を白くしない
        for (let i = 0; i < 7; i++) { const k = (t * .35 + i / 7) % 1, a = i * 2.4 + t * .5; GL.spark({ x: pos[0] + Math.sin(a) * .8, y: pos[1] + .5 + k * 2.3, z: pos[2] + Math.cos(a) * .8, size: .16, c: P.length ? P[i * 11 % P.length].c.map(v => v * .7 + .3) : [1, .8, .4], a: full * Math.sin(k * Math.PI), kind: 1 }); }
      }
    },
    /** 全部の粒を上へ飛び出させ、びんを空にする。びんは画面の端にあるので、真ん中へ寄せて飛ばす。返す場所は世界の座標 */
    burst() {
      const side = pos[0] * -.45, out = P.map((b, i) => { const a = i * 2.39996, k = .1 + (i * 53 % 17) / 13; return { x: pos[0] + b.x * .55, y: pos[1] + Math.max(1.9, b.y + .7), z: pos[2] + b.z * .55, vx: Math.sin(a) * 1.7 * k + side * (.4 + .6 * k), vy: 5.6 + b.y + (i * 29 % 11) * .16, vz: Math.cos(a) * 1.4 * k, c: b.c }; });
      sv += 2.2; P = []; n = 0; return out;
    },
    reset() { P = []; n = 0; acc = joy = sq = sv = 0; ring = null; },
  };
  return J;
})();
