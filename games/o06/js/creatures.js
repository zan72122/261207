'use strict';
// 動物の造形（部品表）と、ゆっくりした動きのポーズ。
// 骨: 0 胴 1 頭 2 前左 3 前右 4 後左 5 後右 6 尾 7 耳左 8 耳右 9 目
const Creatures = (() => {
  const { rc, el, pair, polygonise, Mesh } = Shape;
  const EYE = oklch(0.17, 0.02, 40);
  const eyes = (M, x, y, z, r, s = 1) => { for (const q of [1, -1]) M.ball([x * q, y, z], [r * 0.72, r * s, r * 0.72], 9, EYE, 1, 12, [0, q * 0.5, 0]); };
  const D = {}; // 種類ごとの定義

  // ---- ゆきうさぎ ----
  const rabbit = (fur, ear) => () => {
    const ps = [
      el([0, .30, -.08], [.23, .26, .31], 0, fur, .05), el([0, .36, .13], [.16, .20, .16], 0, fur, .08),
      ...pair(s => el([.155 * s, .19, -.17], [.115, .175, .20], s > 0 ? 4 : 5, fur, .05)),
      ...pair(s => rc([.17 * s, .05, -.16], [.165 * s, .045, .13], .055, .05, s > 0 ? 4 : 5, fur, .03)),
      ...pair(s => rc([.085 * s, .24, .20], [.085 * s, .045, .27], .055, .045, s > 0 ? 2 : 3, fur, .04)),
      el([0, .24, -.40], [.085, .085, .08], 6, fur, .03),
      el([0, .60, .20], [.165, .150, .180], 1, fur, .07), ...pair(s => el([.062 * s, .555, .315], [.075, .06, .07], 1, fur, .05)),
      ...pair(s => el([.095 * s, .90, .10], [.062, .22, .036], s > 0 ? 7 : 8, fur, .05, [-.22, 0, -.20 * s])),
    ];
    const M = polygonise(ps, [-.36, -.03, -.55], [.36, 1.16, .45], .0240, (x, y, z, nx, ny, nz, c, o) => {
      if (o.b0 >= 7 && nz > .35 && y > .76) { const t = sstep(.35, .75, nz) * sstep(.74, .82, y) * sstep(1.10, 1.02, y); return c.map((v, i) => lerp(v, ear[i], t)); }
    });
    eyes(M, .125, .625, .295, .036); M.ball([0, .585, .378], [.02, .014, .012], 1, oklch(.62, .07, 15), 2, 8);
    return M;
  };
  D.rabbit = { build: rabbit(oklch(.93, .012, 75), oklch(.74, .07, 18)), scale: 1.12, eyeY: .625, neck: [0, .48, .13], ear: [.075, .73, .12], tail: [0, .24, -.34], seat: 1.25, speed: .95, tone: [oklch(.86, .07, 10)], hop: 1, tall: 1.0 };
  D.kit = { build: rabbit(oklch(.76, .025, 65), oklch(.70, .06, 20)), scale: .70, eyeY: .625, neck: [0, .48, .13], ear: [.075, .73, .12], tail: [0, .24, -.34], seat: 1.35, speed: .85, tone: [oklch(.84, .06, 40)], hop: 1, tall: .7 };

  // ---- きつね ----
  D.fox = {
    scale: 1.28, eyeY: .825, neck: [0, .62, .36], ear: [.10, .90, .46], tail: [0, .50, -.38], seat: 1.35, speed: .8, tone: [oklch(.80, .10, 45)], legs: 1, sitter: 1, tall: 1.2,
    front: [.075, .46, .27], hind: [.085, .46, -.33], build() {
      const o = oklch(.60, .112, 50), w = oklch(.92, .014, 80), k = oklch(.30, .03, 45);
      const ps = [
        rc([0, .50, -.33], [0, .53, .26], .145, .15, 0, o, .06), el([0, .50, .31], [.125, .17, .125], 0, w, .08),
        ...pair(s => el([.085 * s, .43, -.32], [.085, .15, .13], s > 0 ? 4 : 5, o, .05)),
        ...pair(s => rc([.095 * s, .34, -.37], [.095 * s, .05, -.35], .055, .04, s > 0 ? 4 : 5, k, .05)), ...pair(s => el([.095 * s, .035, -.31], [.05, .035, .075], s > 0 ? 4 : 5, k, .03)),
        ...pair(s => rc([.078 * s, .46, .27], [.075 * s, .05, .28], .062, .042, s > 0 ? 2 : 3, o, .05)), ...pair(s => rc([.075 * s, .20, .28], [.075 * s, .045, .285], .047, .044, s > 0 ? 2 : 3, k, .03)), ...pair(s => el([.075 * s, .035, .32], [.05, .035, .07], s > 0 ? 2 : 3, k, .03)),
        rc([0, .50, -.42], [0, .40, -.76], .065, .125, 6, o, .05), rc([0, .39, -.78], [0, .40, -1.00], .12, .045, 6, w, .05),
        rc([0, .57, .31], [0, .73, .42], .125, .105, 1, o, .08), el([0, .80, .46], [.165, .135, .15], 1, o, .06),
        ...pair(s => el([.105 * s, .755, .48], [.085, .075, .085], 1, w, .06)), rc([0, .775, .56], [0, .748, .71], .078, .032, 1, o, .05), el([0, .735, .60], [.055, .035, .11], 1, w, .03),
        ...pair(s => rc([.098 * s, .89, .44], [.130 * s, 1.09, .42], .068, .010, s > 0 ? 7 : 8, o, .04)),
      ];
      const M = polygonise(ps, [-.30, -.03, -1.10], [.30, 1.16, .80], .0270, (x, y, z, nx, ny, nz, c, q) => {
        if (q.b0 >= 7) { if (nz > .45 && y > .92) return w.map((v, i) => lerp(c[i], v * .8, sstep(.45, .8, nz) * sstep(.92, .97, y))); if (nz < 0 && y > 1.0) return k; }
      });
      eyes(M, .092, .825, .585, .033); M.ball([0, .757, .742], [.024, .02, .018], 1, k, 1, 8); return M;
    }
  };

  // ---- しか ----
  D.deer = {
    scale: 1.32, eyeY: 1.90, neck: [0, 1.25, .42], ear: [.09, 1.98, .70], tail: [0, 1.15, -.62], seat: 1.9, speed: .72, tone: [oklch(.84, .09, 130)], legs: 1, tall: 2.6,
    front: [.13, .95, .34], hind: [.14, .95, -.42], build() {
      const o = oklch(.55, .062, 58), w = oklch(.86, .025, 78), k = oklch(.34, .03, 50), a = oklch(.70, .032, 78);
      const ps = [
        rc([0, 1.08, -.40], [0, 1.10, .32], .225, .215, 0, o, .08), el([0, 1.0, -.05], [.17, .16, .40], 0, w, .05),
        ...pair(s => el([.12 * s, .95, -.44], [.10, .24, .15], s > 0 ? 4 : 5, o, .06)),
        ...pair(s => rc([.135 * s, .80, -.46], [.135 * s, .48, -.53], .068, .044, s > 0 ? 4 : 5, o, .04)), ...pair(s => rc([.135 * s, .48, -.53], [.135 * s, .06, -.45], .042, .040, s > 0 ? 4 : 5, o, .03)),
        ...pair(s => rc([.125 * s, .92, .34], [.12 * s, .48, .34], .072, .044, s > 0 ? 2 : 3, o, .04)), ...pair(s => rc([.12 * s, .48, .34], [.12 * s, .06, .33], .042, .040, s > 0 ? 2 : 3, o, .03)),
        el([0, 1.18, -.64], [.055, .10, .05], 6, w, .04),
        rc([0, 1.20, .36], [0, 1.76, .60], .155, .095, 1, o, .10), rc([0, 1.24, .50], [0, 1.56, .62], .07, .05, 1, w, .05),
        el([0, 1.88, .68], [.115, .115, .145], 1, o, .05), rc([0, 1.86, .76], [0, 1.80, .98], .085, .058, 1, o, .05), el([0, 1.785, 1.0], [.058, .045, .055], 1, w, .03),
        ...pair(s => el([.20 * s, 1.97, .62], [.13, .062, .032], s > 0 ? 7 : 8, o, .03, [0, 0, .38 * s])),
      ];
      const M = polygonise(ps, [-.40, -.02, -.80], [.40, 2.10, 1.10], .0365, (x, y, z, nx, ny, nz, c, q) => {
        if (q.b0 === 0 && ny > .05 && y > 1.08) { const u = z * 7.2, v = Math.atan2(x, y - 1.05) * 3.6, d = Math.hypot(u - Math.round(u), v - Math.round(v) - (Math.round(u) & 1) * .0); if (d < .30 && Math.abs(v) > .4) return w; }
        if (y < .10) return k;
      });
      eyes(M, .098, 1.90, .775, .034); M.ball([0, 1.815, 1.045], [.032, .024, .02], 1, k, 1, 8);
      for (const s of [1, -1]) {
        const q = (a1, b1, r1, r2) => M.tube([a1[0] * s, a1[1], a1[2]], [b1[0] * s, b1[1], b1[2]], r1, r2, 1, a);
        q([.055, 1.96, .66], [.14, 2.20, .54], .026, .023); q([.14, 2.20, .54], [.31, 2.42, .50], .023, .020); q([.31, 2.42, .50], [.33, 2.70, .56], .020, .009);
        q([.13, 2.18, .55], [.13, 2.36, .72], .018, .008); q([.27, 2.37, .505], [.46, 2.50, .56], .018, .008); q([.32, 2.55, .53], [.22, 2.70, .60], .014, .007);
      }
      return M;
    }
  };

  // ---- ふくろう ----
  D.owl = {
    scale: 1.10, eyeY: .86, neck: [0, .72, 0], ear: [.13, 1.02, .05], tail: [0, .2, -.2], seat: .95, speed: 1.3, tone: [oklch(.78, .09, 300)], flyer: 1, tall: 1.1, wing: [.21, .66, 0],
    build() {
      const o = oklch(.60, .028, 295), w = oklch(.90, .014, 80), m = oklch(.76, .02, 300);
      const ps = [
        el([0, .42, 0], [.265, .37, .24], 0, o, .05), el([0, .40, .09], [.19, .30, .17], 0, w, .04), rc([0, .22, -.14], [0, .05, -.30], .11, .06, 6, o, .05),
        ...pair(s => el([.245 * s, .45, -.03], [.065, .30, .17], s > 0 ? 2 : 3, m, .02, [.15, 0, .10 * s])),
        ...pair(s => el([.09 * s, .05, .12], [.06, .05, .08], 0, m, .03)),
        el([0, .86, .02], [.255, .215, .215], 1, o, .05), ...pair(s => el([.098 * s, .855, .14], [.128, .135, .088], 1, w, .025)),
        ...pair(s => rc([.13 * s, 1.0, .06], [.19 * s, 1.13, .04], .05, .012, s > 0 ? 7 : 8, o, .04)),
      ];
      const M = polygonise(ps, [-.40, -.02, -.42], [.40, 1.18, .34], .0255, (x, y, z, nx, ny, nz, c, q) => {
        if (q.b0 === 0 && nz > .3 && y < .68) { const u = x * 13, v = y * 13; const d = Math.hypot((u + (Math.round(v) & 1) * .5) - Math.round(u + (Math.round(v) & 1) * .5), (v - Math.round(v)) * .8); if (d < .22) return m; }
      });
      eyes(M, .098, .86, .222, .050); M.ball([0, .80, .245], [.022, .040, .026], 1, oklch(.70, .09, 75), 2, 8); return M;
    }
  };

  // ---- しろくま（ねむっている） ----
  D.bear = {
    scale: 1.30, eyeY: .60, neck: [0, .50, .55], ear: [.23, .84, .80], tail: [0, .4, -1.1], seat: 0, speed: 0, tone: [oklch(.80, .08, 245)], tall: 1.3,
    build() {
      const o = oklch(.90, .022, 85), k = oklch(.30, .02, 50);
      const ps = [
        el([0, .50, -.35], [.70, .52, .82], 0, o, .10), el([0, .44, .30], [.54, .42, .48], 0, o, .14), ...pair(s => el([.50 * s, .28, -.62], [.30, .30, .42], 0, o, .10)),
        ...pair(s => rc([.42 * s, .20, .40], [.36 * s, .12, 1.12], .20, .135, s > 0 ? 2 : 3, o, .08)), el([0, .36, -1.14], [.09, .09, .08], 6, o, .05),
        rc([0, .46, .52], [0, .52, .82], .34, .29, 1, o, .12), el([0, .56, .92], [.315, .275, .29], 1, o, .06), el([0, .47, 1.17], [.155, .125, .17], 1, o, .06),
        ...pair(s => el([.225 * s, .815, .84], [.088, .088, .055], s > 0 ? 7 : 8, o, .04)),
      ];
      const M = polygonise(ps, [-.92, -.03, -1.30], [.92, 1.08, 1.42], .056);
      eyes(M, .128, .605, 1.165, .036); M.ball([0, .525, 1.335], [.055, .038, .03], 1, k, 1, 10); return M;
    }
  };

  // ---- あざらし ----
  D.seal = {
    scale: 1.30, eyeY: .52, neck: [0, .36, .16], ear: [0, .5, 0], tail: [0, .13, -.72], seat: 1.35, speed: .55, tone: [oklch(.82, .08, 200)], slide: 1, tall: .8, front: [.24, .16, .14],
    build() {
      const o = oklch(.84, .014, 240), g = oklch(.66, .02, 250), k = oklch(.26, .02, 60);
      const ps = [
        rc([0, .29, .08], [0, .21, -.42], .275, .20, 0, o, .08), rc([0, .20, -.42], [0, .11, -.80], .19, .075, 6, o, .08),
        ...pair(s => el([.10 * s, .075, -.93], [.075, .035, .135], 6, o, .04, [0, .55 * s, 0])),
        ...pair(s => el([.29 * s, .10, .10], [.125, .042, .095], s > 0 ? 2 : 3, o, .04, [0, -.5 * s, -.35 * s])),
        el([0, .49, .28], [.215, .19, .21], 1, o, .10), ...pair(s => el([.052 * s, .435, .46], [.066, .052, .055], 1, o, .03)),
      ];
      const M = polygonise(ps, [-.46, -.03, -1.10], [.46, .74, .60], .0290, (x, y, z, nx, ny, nz, c, q) => {
        if (q.b0 !== 1 && ny > -.2) { const n = vnoise(x * 13 + 40, z * 13 + y * 6); if (n > .38) return g; }
      });
      eyes(M, .092, .525, .452, .046); M.ball([0, .468, .520], [.030, .020, .016], 1, k, 1, 8); return M;
    }
  };

  // ---- しまえなが（ちいさな ことり） ----
  D.bird = {
    scale: .86, eyeY: .32, neck: [0, .24, 0], ear: [0, .4, 0], tail: [0, .22, -.2], seat: .7, speed: 1.2, tone: [oklch(.90, .06, 90)], flyer: 1, tall: .5, wing: [.17, .32, 0],
    build() {
      const w = oklch(.94, .010, 80), b = oklch(.48, .035, 25), k = oklch(.27, .01, 280);
      const ps = [
        el([0, .25, .01], [.215, .205, .205], 0, w, .04), el([0, .31, .05], [.165, .145, .16], 1, w, .05),
        ...pair(s => el([.185 * s, .235, -.06], [.040, .095, .145], s > 0 ? 2 : 3, b, .015, [.2, .15 * s, 0])), rc([0, .25, -.18], [0, .34, -.56], .040, .026, 6, k, .02),
      ];
      const M = polygonise(ps, [-.26, .02, -.62], [.26, .50, .26], .0185);
      eyes(M, .072, .325, .188, .021); M.ball([0, .295, .212], [.016, .014, .022], 1, k, 1, 8);
      for (const s of [1, -1]) M.tube([.05 * s, .07, .02], [.055 * s, 0, .04], .010, .010, 0, b); return M;
    }
  };

  // ---- ポーズ ----
  const I = M4.about(0, 0, 0, 0, 0, 0);
  function pose(a, out) { // a: 動物の状態 → 骨行列 10 本
    const d = D[a.sp], s = d.scale, set = (i, m) => out.set(m, i * 16);
    const br = 1 + .012 * Math.sin(a.breath), w = a.walkAmt, ph = a.walkPhase;
    let root = M4.about(0, 0, 0, a.tilt || 0, a.th, a.roll || 0, s * (a.sq ? 1 + a.sq * .4 : 1), s * (1 - (a.sq || 0)), s, a.x, a.y + (d.hop ? Math.max(0, Math.sin(ph)) * w * .24 * s : 0), a.z);
    let body = root, front0 = 0;
    const chain = (p, m) => M4.mul(new Float32Array(16), p, m);
    if (d.hop) { const h = Math.max(0, Math.sin(ph)) * w; body = chain(root, M4.about(0, .12, -.1, -.30 * Math.cos(ph) * w * (h > 0 ? 1 : 0) + .10 * a.crouch, 0, 0, 1, br * (1 - .10 * a.crouch), 1)); }
    else if (d.sitter) { front0 = .60 * a.sit; body = chain(root, M4.about(0, .46, .27, -front0 + .10 * a.crouch, 0, 0, br, br, 1, 0, w * .018 * Math.sin(ph * 2) - .05 * a.crouch, 0)); }
    else if (d.slide) body = chain(root, M4.about(0, 0, 0, .10 * Math.sin(ph) * w, .10 * Math.sin(ph * .5) * w, 0, 1, br * (1 + .05 * Math.sin(ph) * w), 1));
    else body = chain(root, M4.about(0, 0, 0, 0, 0, 0, br, 1 + .010 * Math.sin(a.breath) + w * .0, 1, 0, w * .02 * Math.sin(ph * 2), 0));
    set(0, body);
    const nk = d.neck, head = chain(body, M4.about(nk[0], nk[1], nk[2], a.hp + front0 * .9, a.hy, a.hr || 0));
    set(1, head);
    if (d.legs) {
      const f = d.front, h = d.hind, A = .42 * w, sit = d.sitter ? a.sit : 0, hr = -(1.28 * sit - front0);
      set(2, chain(body, M4.about(f[0], f[1], f[2], front0 + A * Math.sin(ph), 0, 0))); set(3, chain(body, M4.about(-f[0], f[1], f[2], front0 - A * Math.sin(ph), 0, 0)));
      set(4, chain(body, M4.about(h[0], h[1], h[2], hr - A * Math.sin(ph), 0, .10 * sit))); set(5, chain(body, M4.about(-h[0], h[1], h[2], hr + A * Math.sin(ph), 0, -.10 * sit)));
    } else if (d.hop) {
      const h = Math.max(0, Math.sin(ph)) * w, e = Math.cos(ph) * w;
      for (const [i, q] of [[2, 1], [3, -1]]) set(i, chain(body, M4.about(.085 * q, .25, .2, -.7 * h + .2 * e, 0, 0)));
      for (const [i, q] of [[4, 1], [5, -1]]) set(i, chain(body, M4.about(.16 * q, .18, -.16, .75 * h, 0, 0)));
    } else if (d.flyer) {
      const f = d.wing, op = a.fly, fl = Math.sin(a.flap) * .55 * op;
      for (const [i, q] of [[2, 1], [3, -1]]) set(i, chain(body, M4.about(f[0] * q, f[1], f[2], 0, 0, q * (1.35 * op + fl), 1 + op * .3, 1 + op * .75, 1 + op * .9)));
      set(4, body); set(5, body);
    } else if (d.slide) { const q = .5 * Math.sin(ph) * w + (a.clap || 0); set(2, chain(body, M4.about(.22, .16, .1, 0, q, .25 * (a.clap || 0)))); set(3, chain(body, M4.about(-.22, .16, .1, 0, -q, -.25 * (a.clap || 0)))); set(4, body); set(5, body); }
    else for (let i = 2; i < 6; i++) set(i, body);
    const t = d.tail; set(6, chain(body, M4.about(t[0], t[1], t[2], (d.sitter ? .52 * a.sit + .18 * w : 0) + (d.slide ? .12 * Math.sin(ph + 1) * w : 0), a.tail * (d.sitter ? 1 + a.sit * 1.2 : 1), 0)));
    const e = d.ear; for (const [i, q] of [[7, 1], [8, -1]]) set(i, chain(head, M4.about(e[0] * q, e[1], e[2], -.55 * a.earDown + (q > 0 ? a.earL : a.earR) * -.25, 0, -q * .30 * a.earDown + (q > 0 ? a.earL : a.earR) * q * -.35)));
    set(9, chain(head, M4.about(0, d.eyeY, 0, 0, 0, 0, 1, Math.max(.10, 1 - a.lid), 1)));
    return out;
  }
  return { D, pose, I };
})();
