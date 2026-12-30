'use strict';
// 谷の地形・木・茂み・灯ろうの形と、夜ごとの配置。
const World = (() => {
  const { rc, el, cn, polygonise, Mesh } = Shape;
  const G = { x0: -27, z0: -27, cell: .25, nx: 217, nz: 153 }; // 地形グリッド
  const LM = { x0: -18, z0: -24, size: 36 };                    // 光の地図の範囲
  const w = { G, LM, H: new Float32Array(G.nx * G.nz), pond: null, props: [], homes: {}, flip: 1, night: 0 };

  function raw(x, z) {
    const t = Math.max(0, 3 - z), X = x * w.flip;
    let h = .085 * t + .0052 * t * t;
    h += .30 * Math.sin(X * .40 + .8) * Math.sin(z * .36 + .6) + .16 * vnoise(X * .33 + 7, z * .33) + .05 * vnoise(X * .9, z * .9 + 3);
    h += .018 * Math.max(0, Math.abs(X) - 6.5) ** 2;
    h += .5 * Math.exp(-((X + 6) ** 2 / 14 + (z + 14) ** 2 / 9)) + .35 * Math.exp(-((X - 7) ** 2 / 12 + (z + 15) ** 2 / 9)); // 稜線のこぶ
    const over = Math.max(0, -17.5 - z); h -= over * over * .07; // 稜線の向こうは下る
    return h;
  }
  const pondR = (x, z) => Math.hypot((x - w.pond.x) / w.pond.rx, (z - w.pond.z) / w.pond.rz) * (1 + .06 * Math.sin(3 * Math.atan2(z - w.pond.z, x - w.pond.x) + 1));
  function height(x, z) { const r = pondR(x, z); return lerp(raw(x, z), w.pond.y, sstep(1.55, 1.0, r)); }
  function ground(x, z) { // 双線形
    const fx = clamp((x - G.x0) / G.cell, 0, G.nx - 1.001), fz = clamp((z - G.z0) / G.cell, 0, G.nz - 1.001), i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, q = j * G.nx + i, H = w.H;
    return (H[q] * (1 - a) + H[q + 1] * a) * (1 - b) + (H[q + G.nx] * (1 - a) + H[q + G.nx + 1] * a) * b;
  }

  function build(night, seed) {
    const r = RNG(seed); w.night = night; w.flip = night % 2 ? -1 : 1; const F = w.flip;
    w.pond = { x: 3.7 * F, z: -4.6, rx: 3.9, rz: 2.35, y: 0 }; w.pond.y = raw(w.pond.x, w.pond.z) - .16;
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) w.H[j * G.nx + i] = height(G.x0 + i * G.cell, G.z0 + j * G.cell);
    const P = w.props = [], add = (kind, x, z, s, rot = r() * TAU, rad = .8) => { P.push({ kind, x, z, y: ground(x, z) - .04, s, rot, rad: rad * s, sway: r() * TAU, shed: 0 }); return P[P.length - 1]; };
    const j = (a) => r.range(-a, a);
    // 稜線の林
    for (const [x, z, s] of [[-13.4, -14.5, 1.25], [-10.8, -16.4, 1.45], [-8.4, -15.2, 1.05], [-5.2, -17.0, 1.2], [-1.9, -16.6, .95], [1.7, -17.2, 1.3], [4.4, -16.2, 1.0], [7.2, -16.8, 1.4], [9.8, -15.0, 1.15], [12.4, -15.8, 1.5], [15, -13.2, 1.3], [-15.6, -11.8, 1.3]])
      add(r() < .6 ? 'fir' : 'fir2', x * F + j(.5), z + j(.5), s * r.range(.92, 1.1));
    // 谷の両わき
    for (const [x, z, s] of [[-11.2, -9.4, 1.25], [-9.3, -5.9, 1.05], [-12.0, -4.0, 1.35], [11.3, -9.6, 1.2], [12.6, -5.2, 1.3], [-9.9, -1.2, 1.2]]) add(r() < .5 ? 'fir' : 'fir2', x * F + j(.4), z + j(.4), s);
    add('fir2', 2.6 * F, -11.8 + j(.4), .82); add('fir2', -6.6 * F, -11.6 + j(.4), .9).tag = 'momo';
    add('bare', -4.9 * F, -2.7, 1.0, F > 0 ? .25 : Math.PI - .25, .35).tag = 'bare';
    add('stump', 8.7 * F, -8.0, 1.0, .4, .55).tag = 'stump';
    add('bush', -1.2 * F + j(.3), -7.3, 1.0, undefined, .75); add('bush', 5.9 * F + j(.3), -12.6, 1.05, undefined, .75); add('bush', 8.3 * F, -1.3 + j(.3), .9, undefined, .7); add('bush', -7.4 * F, -8.2, .85, undefined, .7);
    const bu = add('bush', 1.2 * F + j(.3), .2 + j(.2), .78, undefined, .6);
    const b1 = P.find(p => p.kind === 'bush');
    // 動物のかくれ場所（夜ごとに少し変わる）
    const swap = r() < .5;
    w.homes = {
      rabbit: { x: bu.x + .95 * F, z: bu.z - .75, th: -.5 * F }, kit: { x: bu.x + .1 * F, z: bu.z - 1.2, th: .4 * F },
      fox: swap ? { x: -7.9 * F, z: -4.6, th: .9 * F } : { x: 6.6 * F, z: -12.0, th: -.5 * F },
      deer: swap ? { x: 3.6 * F, z: -12.9, th: -.7 * F } : { x: -8.6 * F, z: -12.6, th: .7 * F },
      owl: { x: 8.7 * F, z: -8.0, th: -.35 * F, perch: 'stump' },
      bear: { x: -2.6 * F, z: -10.6, th: .45 * F }, seal: { x: w.pond.x + .9 * F, z: w.pond.z - .35, th: -.25 * F },
      bird: { x: -4.9 * F, z: -2.7, th: .1 * F, perch: 'bare' }, momo: { x: -6.6 * F, z: -11.2, th: .15 * F, perch: 'momo' }
    };
    void b1; return w;
  }

  // ---- 形 ----
  const snow = oklch(.93, .012, 250), leaf = oklch(.36, .045, 165), bark = oklch(.36, .03, 50);
  const mk = {
    fir() { return fir([[.20, 1.12, 1.15], [.88, .93, 1.05], [1.52, .73, .98], [2.12, .54, .92], [2.72, .34, .98]], 3); },
    fir2() { return fir([[.15, 1.18, 1.05], [.80, .92, .98], [1.42, .66, .90], [2.0, .38, .92]], 9); },
    bush() {
      const ps = [el([0, .30, 0], [.62, .46, .5], 0, snow, .1), el([.46, .22, .12], [.42, .34, .38], 0, snow, .12), el([-.44, .20, -.05], [.44, .32, .4], 0, snow, .12), el([.1, .18, .36], [.36, .26, .3], 0, snow, .1)];
      return polygonise(ps, [-1, -.15, -.7], [1, .85, .8], .055, (x, y, z, nx, ny, nz) => ny < .12 + .3 * vnoise(x * 9, z * 9) && y < .42 ? leaf : null, (x, y, z) => .035 * vnoise(x * 8 + y * 3, z * 8 - y * 4) * (y < .4 ? 1.4 : .3));
    },
    mound() { const ps = [el([0, .52, -.2], [.92, .72, 1.02], 0, snow, .1), el([0, .42, .75], [.62, .55, .72], 0, snow, .25)]; return polygonise(ps, [-1.1, -.1, -1.4], [1.1, 1.35, 1.6], .085); },
    bare() { // 雪をのせた はだかの木。左の枝に ことりが とまる
      const b = (a, c, r1, r2) => rc(a, c, r1, r2, 0, bark, .05);
      const ps = [b([0, -.1, 0], [.05, 1.3, 0], .17, .115), b([.05, 1.3, 0], [-.10, 2.5, .05], .115, .07), b([-.10, 2.5, .05], [.12, 3.3, 0], .07, .03),
        b([.04, 1.15, 0], [.95, 1.66, .25], .08, .055), b([.95, 1.66, .25], [1.85, 1.74, .30], .055, .035), b([.95, 1.66, .25], [1.45, 2.30, .1], .05, .025),
        b([-.03, 1.75, 0], [-.85, 2.35, -.1], .07, .04), b([-.85, 2.35, -.1], [-1.25, 3.0, 0], .042, .034), b([-.85, 2.35, -.1], [-1.5, 2.45, .1], .040, .034), b([-.08, 2.45, .05], [.55, 3.0, .1], .05, .025)];
      return polygonise(ps, [-1.65, -.12, -.35], [1.98, 3.42, .5], .042, (x, y, z, nx, ny) => ny > .28 ? snow : null, (x, y, z) => 0);
    },
    stump() {
      const ps = [rc([0, -.1, 0], [.02, 1.55, 0], .40, .30, 0, bark, .03), el([.02, 1.62, 0], [.40, .20, .39], 0, snow, .03), rc([.28, 1.0, .05], [.62, 1.28, .12], .10, .06, 0, bark, .06), rc([.25, .05, .2], [.5, -.05, .38], .13, .07, 0, bark, .1), rc([-.25, .05, .2], [-.48, -.05, .34], .13, .07, 0, bark, .1)];
      return polygonise(ps, [-.7, -.12, -.5], [.8, 1.98, .6], .042, (x, y, z, nx, ny, nz) => ny > .45 || y > 1.52 + .05 * Math.sin(Math.atan2(z, x) * 5) ? snow : Math.hypot(x - .02, y - .95) < .15 && nz > .4 ? oklch(.2, .02, 50) : null, (x, y, z) => y < 1.4 ? .02 * Math.sin(Math.atan2(z, x) * 9 + y * 2) : 0);
    },
    // 灯ろう：色チャンネルに「玉の中心」、mat に生まれる順番を入れる
    lamp0() { const M = new Mesh(); let o = 0; const ring = (n, R, y, r, ph) => { for (let i = 0; i < n; i++) { const a = TAU * i / n + ph; ballc(M, [Math.cos(a) * R, y, Math.sin(a) * R], [r, r * .96, r], o++); } }; ring(8, .315, .11, .128, 0); ring(7, .245, .295, .118, .2); ring(5, .160, .465, .110, .5); ring(3, .075, .615, .098, .2); ballc(M, [0, .745, 0], [.088, .085, .088], o++); return M; },
    lamp1() { const M = new Mesh(); let o = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const a = TAU * (i + k * .5) / 6, R = k ? .19 : .32; ballc(M, [Math.cos(a) * R, k ? .28 : .17, Math.sin(a) * R], [.052, k ? .27 : .22, .145], o++, [0, -a, k ? -.22 : -.72]); } return M; },
    lamp2() { const M = new Mesh(); ballc(M, [0, 0, 0], [.27, .25, .27], 0); ballc(M, [0, .25, 0], [.10, .035, .10], 3); ballc(M, [0, -.25, 0], [.09, .03, .09], 3); ballc(M, [0, .45, 0], [.012, .2, .012], 5); return M; },
  };
  function ballc(M, c, r, order, rot) { const n0 = M.c.length; M.ball(c, r, 0, [0, 0, 0], order, 14, rot); const e = c.map(v => { const u = clamp(v * .5 + .5); return u * u; }); for (let i = n0; i < M.c.length; i += 4) { M.c[i] = e[0]; M.c[i + 1] = e[1]; M.c[i + 2] = e[2]; } }
  function fir(tiers, sd) { // 雪をのせた もみの木。枝先は波うち、下の段ほど重い
    const ps = [rc([0, -.1, 0], [0, .6, 0], .13, .12, 0, bark, 0)];
    for (const [y, R, h] of tiers) ps.push(cn(y, h, R, R * .16, 0, leaf, .07, .055));
    const top = tiers[tiers.length - 1], H = top[0] + top[2], B = tiers[0][1];
    return polygonise(ps, [-B - .2, -.1, -B - .2], [B + .2, H + .2, B + .2], .078, (x, y, z, nx, ny, nz) => { const s = ny * .8 + .55 * vnoise(x * 5 + sd, z * 5 + y * 4); return ny > -.1 && s > .02 ? snow : leaf; },
      (x, y, z) => { const a = Math.atan2(z, x), R = Math.hypot(x, z), q = Math.floor(y * 1.5); return Math.min(1, R * 1.6) * (.050 * Math.sin(a * 7 + q * 2.1 + sd) + .030 * Math.sin(a * 13 - q * 1.3) + .045 * vnoise(x * 4 + sd, z * 4 + y * 3)); });
  }
  w.build = build; w.ground = ground; w.pondR = pondR; w.make = mk; w.raw = raw;
  // メッシュの一覧（作る順。先に見えるものから）
  w.meshList = ['fir', 'fir2', 'bush', 'bare', 'stump', 'mound', 'lamp0', 'lamp1', 'lamp2', 'rabbit', 'fox', 'bird', 'seal', 'owl', 'deer', 'bear', 'kit', 'momo'];
  w.makeMesh = (k) => (mk[k] ? mk[k]() : Creatures.D[k].build()).pack();
  return w;
})();
