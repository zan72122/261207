/* 夜空。遊びで溜まる24個の星が、周ごとに違う絵につながる。 */
var Night = (() => {
  'use strict';
  const Z = -9, T = Math.PI * 2, N = 24, G = 6;
  const cl = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); }, rnd = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const COL = ['#d9a066', '#f2c14e', '#56b8e6', '#f4efe4', '#f2a7c3', '#e4483f', '#5cc16f', '#f08a3c'];

  /* 絵の下書き。p=24点（夜の見上げカメラで上半分に入る x±5.4・y 1.5〜6）。
     line=[点の番号…]。番号に .5 を足した点は角（まるめない）。[x,y,1なら角] は星のない通り道。はじめと終わりが同じなら輪 */
  const mir = a => a.map(([x, y]) => [-x, y]);
  const PIC = [
    { // うさぎ：左耳 0-4、左ほほ 5-6、あご 7、右 8-14、目 15-16、鼻 17、口のはし 18-19、耳の中 20-23
      p: (() => { const L = [[-.5, 3.72], [-.62, 4.95], [-1.2, 6.0], [-1.78, 4.95], [-1.5, 3.5], [-2.25, 2.55], [-1.55, 1.65]], I = [[-1.05, 4.15], [-1.19, 5.25]]; return [...L, [0, 1.45], ...mir(L).reverse(), [-1, 2.85], [1, 2.85], [0, 2.5], [-.66, 2.12], [.66, 2.12], ...I, ...mir(I)]; })(),
      line: [[.5, 1, 2, 3, 4.5, 5, 6, 7, 8, 9, 10.5, 11, 12, 13, 14.5, .5], [17.5, [0, 2.17, 1], [-.3, 1.92], 18], [[0, 2.17, 1], [.3, 1.92], 19], [20, 21], [22, 23]], eye: [15, 16], c: '#ffc2dc',
    },
    { // 音符：左の玉 0-5、右の玉 6-11、ぼうと旗
      p: (() => { const e = (x, y) => [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * T + .3, u = Math.cos(a) * 1.0, v = Math.sin(a) * .68; return [x + u * .94 - v * .34, y + u * .34 + v * .94]; }); return [...e(-2.35, 2.25), ...e(2.05, 2.65), [-1.4, 3.35], [-1.4, 4.3], [3.0, 3.65], [3.0, 4.6], [-1.4, 5.2], [.8, 5.6], [3.0, 6.0], [-1.4, 4.75], [.8, 4.9], [3.0, 5.3], [-.3, 5.4], [1.9, 5.8]]; })(),
      line: [[0, 1, 2, 3, 4, 5, 0], [0.5, 12.5, 13.5, 19.5, 16.5, 22.5, 17.5, 23.5, 18.5, 21.5, 15.5, 14.5, 6.5], [6, 7, 8, 9, 10, 11, 6], [19.5, 20.5, 21.5]], eye: [], c: '#ffe08a',
    },
    { // おうち：屋根 0-2、壁 3-6、戸 7-11、窓 12-15、えんとつ 16-19、けむり 20-23
      p: [[-3.2, 3.95], [-.3, 5.75], [2.6, 3.95], [-2.6, 3.95], [-2.6, 1.55], [2.0, 1.55], [2.0, 3.95], [-1.75, 1.55], [-1.75, 2.6], [-1.15, 3.1], [-.55, 2.6], [-.55, 1.55], [.25, 2.2], [.25, 3.15], [1.35, 3.15], [1.35, 2.2], [.95, 4.97], [.95, 5.7], [1.65, 5.7], [1.65, 4.54], [2.1, 6.0], [2.8, 5.6], [3.5, 6.0], [4.2, 5.65]],
      line: [[0.5, 1.5, 16.5, 17.5, 18.5, 19.5, 2.5, 6.5, 3.5, 0.5], [3.5, 4.5, 7.5, 11.5, 5.5, 6.5], [7.5, 8.5, 9, 10.5, 11.5], [12.5, 13.5, 14.5, 15.5, 12.5], [18.5, 20, 21, 22, 23]], eye: [], c: '#ffc98f',
    },
    { // くじら：からだ 0-13、目 14、口 15、しお 16-20、ひれ 21-23
      p: [[-4.7, 2.95], [-4.0, 4.05], [-2.3, 4.55], [-.2, 4.25], [1.9, 3.5], [3.45, 3.75], [2.65, 4.85], [3.95, 4.62], [5.35, 5.1], [4.2, 3.5], [3.1, 2.15], [.9, 1.5], [-1.8, 1.45], [-3.9, 1.9], [-3.0, 3.6], [-3.1, 2.68], [-2.3, 5.25], [-3.1, 5.95], [-3.75, 5.5], [-1.5, 5.95], [-.85, 5.5], [-1.0, 2.8], [.4, 1.95], [.25, 2.9]].map(([x, y]) => [x - .35, y]),
      line: [[0, 1, 2, 3, 4, 5.5, 6.5, 7.5, 8.5, 9.5, 10, 11, 12, 13, 0], [0, [-3.95, 2.42], 15], [2.5, 16.5, 17, 18], [16.5, 19, 20], [21, [-.95, 2.15], 22.5, [-.3, 2.4], 23]], eye: [14], c: '#9fdcff',
    },
  ];
  // 上に電球かざりの通る帯を残すため、全体を少しちぢめて下げる
  const fit = ([x, y, h]) => [x * .94, 1.4 + (y - 1.5) * .93, h];
  for (const P of PIC) { P.p = P.p.map(fit); P.line = P.line.map(l => l.map(k => k.length ? fit(k) : k)); }
  // 生まれる順をとびとびにする。最後につながるまで、何の絵か分からない楽しみを残す
  const ord = i => i * 7 % N;
  const pic = r => PIC[((Math.round(r) || 0) % 4 + 4) % 4];

  /** 線を、等しい間かくの光の点の列にする */
  const trace = P => {
    const out = [];
    for (const l of P.line) {
      const q = l.map(k => k.length ? { p: k, hard: !!k[2] } : { p: P.p[Math.floor(k)], hard: k % 1 > .4 }), n = q.length, loop = l[0] === l[n - 1];
      let left = 0;
      for (let i = 0; i < n - 1; i++) {
        const a = q[i].p, b = q[i + 1].p, z = i ? q[i - 1] : loop ? q[n - 2] : null, w = i < n - 2 ? q[i + 2] : loop ? q[1] : null, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const tan = (u, v, me) => !u || !v || me.hard ? null : [0, 1].map(k => (v[k] - u[k]) / (Math.hypot(v[0] - u[0], v[1] - u[1]) || 1) * d);
        const s = [b[0] - a[0], b[1] - a[1]]; let ta = tan(z && z.p, b, q[i]), tb = tan(a, w && w.p, q[i + 1]);
        // 片側が角なら、もう片側の曲がりだけで弧にする
        if (!ta) ta = tb ? s.map((v, k) => v * 1.5 - tb[k] * .5) : s; if (!tb) tb = s.map((v, k) => v * 1.5 - ta[k] * .5);
        let prev = a;
        for (let j = 1; j <= 200; j++) {
          const t = j / 200, t2 = t * t, t3 = t2 * t, p = [0, 1].map(k => (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * ta[k] + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * tb[k]);
          left += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; if (left >= .11) { left -= .11; out.push(p); }
        }
      }
    }
    return out;
  };

  /** 点ごとに色を変えられる幕。f(u,v)→[位置, 色]。向きはそろえて、光の当たりむらを出さない */
  const EM = 3, sheet = (nu, nv, f) => {
    const o = { pos: [], nrm: [], col: [], mat: [], idx: [] };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, c] = f(i / nu, j / nv); o.pos.push(...p); o.nrm.push(0, 0, 1); o.col.push(...c.map(v => v / (EM * 2))); o.mat.push(1, 0, 0, EM); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; o.idx.push(a, a + 1, c, a + 1, c + 1, c); }
    return o;
  };
  const join = l => { const o = { pos: [], nrm: [], col: [], mat: [], idx: [] }; for (const b of l) { const s = o.pos.length / 3; for (const k of ['pos', 'nrm', 'col', 'mat']) for (const v of b[k]) o[k].push(v); for (const v of b.idx) o.idx.push(v + s); } for (const k in o) o[k] = k === 'idx' ? new Uint32Array(o[k]) : new Float32Array(o[k]); return o; };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const ramp = (s, y) => { let i = 0; while (i < s.length - 2 && y > s[i + 1][0]) i++; return mix(s[i][1], s[i + 1][1], sm((y - s[i][0]) / (s[i + 1][0] - s[i][0]))); };

  const sky = () => { const S = [[-3, '#a884cf'], [0, '#7d66c2'], [2.6, '#4c4aa8'], [5.4, '#2b3787'], [9, '#18215f']].map(([y, c]) => [y, hex(c)]); return sheet(32, 40, (u, v) => { const a = (u - .5) * 1.9, y = -9 + v * 24; return [[Math.sin(a) * 26, y, 10 - Math.cos(a) * 26], ramp(S, y)]; }); };
  const HILL = [
    { z: -11.5, c: ['#5f55ab', '#7a68bd'], h: x => .75 + .42 * Math.sin(x * .42 + 1) + .2 * Math.sin(x * .9 + .4) },
    { z: -10, c: ['#3f3f8e', '#5a53a5'], h: x => .3 + .4 * Math.sin(x * .36 + 3.6) + .16 * Math.sin(x * .83 + 2) },
    { z: -8.4, c: ['#2a2f70', '#3f4189'], h: x => -.25 + .36 * Math.sin(x * .47 + 5.2) + .12 * Math.sin(x * 1.1) }];
  const HOME = [[1, -6.1, .5], [1, -5.1, .42], [2, -3.0, .5], [1, 1.2, .4], [2, 3.9, .52], [1, 5.7, .46], [1, 6.6, .4], [2, -7.6, .5]], WIN = [];
  const land = () => {
    const l = HILL.map(({ z, c, h }) => { const [a, b] = c.map(hex); return sheet(64, 5, (u, v) => { const x = (u - .5) * 28; return [[x, h(x) - (1 - v) * 7, z], mix(b, a, sm(v * 1.0))]; }); });
    const b = Mesh(), em = (c, k = 1) => b.mat({ color: hex(c).map(v => v * k / 6), rough: 1, emit: EM });
    for (const [k, x, s] of HOME) {
      const H = HILL[k], y = H.h(x) + .12 * s, z = H.z - .06; b.save().move(x, y, z).scale(s);
      em(k === 2 ? '#4a4796' : '#6a62b4', 1).box(1, .9, .1, .02, 1);
      em(k === 2 ? '#7a4f94' : '#8d64a8', 1).tri([-.68, .38, .06], [.68, .38, .06], [0, 1.02, .06]).box(.001, .001, .001, 0, 1);
      em('#ffcf74', 1.5).save().move(-.02, .1, .06).box(.3, .32, .02, .02, 1).load(); b.load(); WIN.push([x, y + .1 * s, z + .1, s]);
    }
    for (let i = 0; i < 13; i++) { const k = i % 2 + 1, H = HILL[k], x = -8.6 + i * 1.43 + rnd(i) * .5, s = .22 + .12 * rnd(i + 30); if (HOME.some(q => q[0] === k && Math.abs(q[1] - x) < .75)) continue; b.save().move(x, H.h(x), H.z - .04); em('#4a3f7c').box(s * .3, s * 1.6, .02, .005, 1); em(k === 2 ? '#3a4a8c' : '#5257a6').move(0, s * 1.55, .02).scale(1, 1.2, .08).sphere(s, 18).load(); }
    return [...l, b.build()];
  };
  const moon = () => {
    const b = Mesh(), em = (c, k = 1) => b.mat({ color: hex(c).map(v => v * k / 6), rough: 1, emit: EM });
    em('#ffe39a', 1.05).sphere(1, 40);
    for (const s of [-1, 1]) {
      em('#8a6a4a').save().move(s * .37, .1, .96).turn('y', s * .3).turn('z', Math.PI).torus(.15, .03, Math.PI, 16, 8).load();
      em('#ffb79c').save().move(s * .58, -.16, .79).turn('y', s * .6).scale(1, .72, .15).sphere(.13, 16).load();
    }
    em('#8a6a4a').save().move(0, -.14, 1).turn('z', Math.PI + .3).torus(.15, .028, Math.PI - .6, 14, 8).load();
    return b.build();
  };
  /** ふっくらした五つ角の星。角はまるい。裏は見えないので作らない */
  const puff = (b, i, s) => {
    const c = mix(hex(COL[i % 8]), hex('#fff0c0'), .35); b.mat({ color: c.map(v => v * .5), rough: .4, emit: .9 });
    const from = b.count; b.save().turn('x', Math.PI / 2).lathe([[1, 0], [.86, .5], [.5, .86], [0, 1]], 40).load();
    b.warp(([x, y, z]) => { const r = Math.hypot(x, y), a = Math.atan2(x, y), w = Math.cos(a * 5) * .5 + .5, R = .56 + .44 * w ** 1.6; return [x * R * s[2] + s[0], y * R * s[2] + s[1], z * .34 * s[2] + (s[3] || 0)]; }, from); return b;
  };
  const one = i => puff(Mesh(), i, [0, 0, 1]).build();

  const SIZE = (P, k) => P.eye.includes(k) ? .3 : .225, BACK = Array.from({ length: 64 }, (_, i) => [(rnd(i) - .5) * 26, .9 + rnd(i + 99) * 7.6, -11.8, .05 + .07 * rnd(i + 7) ** 3, i]);
  let up, cache = {};
  const book = r => { const n = PIC.indexOf(pic(r)); return cache[n] ||= { dots: trace(PIC[n]), full: Array.from({ length: N / G }, (_, g) => { const b = Mesh(); for (let i = g * G; i < g * G + G; i++) { const k = ord(i), p = PIC[n].p[k]; puff(b, i, [p[0], p[1], SIZE(PIC[n], k), Z]); } return GL.mesh(b.build()); }) }; };

  return {
    count: N, pictures: PIC.length,
    build() { up = { sky: GL.mesh(join([sky(), ...land()])), moon: GL.mesh(moon()), one: COL.map((_, i) => GL.mesh(one(i))) }; for (let r = 0; r < 4; r++) book(r); },
    star(i, round = 0) { const p = pic(round).p[ord(i)]; return [p[0], p[1], Z]; },
    draw({ t = 0, open = 0, stars = [], link = 0, round = 0 }) {
      if (open <= .001) return;
      const o = sm(open), P = pic(round), B = book(round), S = GL.spark, id = M4.id();
      // 夕やけの明るさから夜へ。壁が下り始めた時に急に暗くならないように
      GL.draw(up.sky, id, { noShadow: 1, tint: mix([1.8, 1.3, 1.2], [1, 1, 1], o) });
      const mx = 7.35, my = 4.95 - (1 - o) * 3.2 + Math.sin(t * .3) * .04; GL.draw(up.moon, M4.trs(mx, my, -10.6, -.06, -.3, .08, .92), { noShadow: 1 }); S({ x: mx, y: my, z: -10.8, size: 2.9, c: [1, .82, .5], a: .2 * o, kind: 0 });
      for (const [x, y, z, s, i] of BACK) { const k = .55 + .45 * Math.sin(t * (.7 + rnd(i + 3) * 1.3) + i * 2.4); S({ x, y, z, size: s * (1 + .25 * k), c: i % 3 ? [.85, .9, 1] : [1, .88, .7], a: o * (.35 + .6 * k) * (1 - .55 * link), kind: 0 }); }
      for (const [x, y, z, s] of WIN) S({ x, y, z, size: s * .75, c: [1, .62, .22], a: .32 * o, kind: 0 });

      const done = []; for (let g = 0; g < N / G; g++) { done[g] = true; for (let i = g * G; i < g * G + G; i++) if (!((stars[i] || 0) >= .999)) done[g] = false; if (done[g]) GL.draw(B.full[g], id, { noShadow: 1, glow: .12 }); }
      for (let i = 0; i < N; i++) {
        const v = cl(stars[i] || 0); if (v < .004) continue;
        const k = ord(i), [x, y] = P.p[k], r = SIZE(P, k), c = mix(hex(COL[i % 8]), [1, .86, .55], .4), tw = .5 + .5 * Math.sin(t * 1.7 + i * 1.9), born = Math.sin(v * Math.PI);
        // 生まれる時は、くるっと回りながら少し大きくふくらんで落ち着く
        if (!done[(i / G) | 0]) GL.draw(up.one[i % 8], M4.trs(x, y, Z, 0, 0, (1 - v) * 3, r * (v + .7 * born)), { noShadow: 1, glow: .12 + 1.4 * born });
        S({ x, y, z: Z + .1, size: r * (2.6 + .5 * tw + 2.5 * born), c, a: v * (.15 + .08 * tw) + born * .4, kind: 0 });
        S({ x, y, z: Z + .12, size: r * (1.9 + 1.2 * tw + 3 * born), c: [1, .95, .8], a: v * (.04 + .2 * tw * tw) + born * .6, kind: 1 });
      }
      if (link > 0) {
        const D = B.dots, C = mix(hex(P.c), [1, .95, .85], .25), h = cl(link) * D.length, e = link >= 1 ? 1 : 0;
        for (let i = 0; i < h && i < D.length; i++) { const n = h - i, new_ = e ? 0 : Math.exp(-n * .17), run = Math.max(0, Math.sin(i * .13 - t * 2.2)) ** 6; S({ x: D[i][0], y: D[i][1], z: Z + .05, size: .15 + .1 * new_, c: C, a: .4 + .7 * new_ + .2 * run, kind: 0 }); if (i % 8 === 3) S({ x: D[i][0], y: D[i][1], z: Z - .05, size: .62, c: C, a: .05 + .06 * run, kind: 0 }); }
        if (!e) { const p = D[Math.min(D.length - 1, h | 0)]; S({ x: p[0], y: p[1], z: Z + .2, size: .9, c: [1, .92, .7], a: 1, kind: 1 }); S({ x: p[0], y: p[1], z: Z + .2, size: .7, c: [1, .8, .45], a: .8, kind: 0 }); }
      }
    },
  };
})();
