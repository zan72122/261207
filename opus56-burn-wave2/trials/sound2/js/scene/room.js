/* 部屋・おもちゃ箱・電球かざり。窓口は API.md §7。
   動かない物は1つの形にまとめ、描画回数を減らす。電球は GL.ball（まとめ描き）に任せる。 */
var Room = (() => {
  'use strict';
  const PI = Math.PI, T = PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const MOUTH = 1.15, HINGE = -.8, WALL_H = 5.2, WIN = { x: -3.9, y: 1.86, w: 2.1, h: 1.26 };
  const PAINT = ['#ec6a5c', '#3f9bdc', '#74bf5a', '#a27bdc'].map(hex);           // 周回ごとの箱の色
  const BULB = ['#ff4a42', '#ff8f1f', '#ffd62e', '#45c95a', '#35a4ff', '#b46bff'].map(hex);
  // 朝・夕方・夜の3つの色のあいだを day でつなぐ
  const key = (a, b, c) => d => a.map((v, i) => d < 1 ? mix(v, b[i], clamp(d)) : mix(b[i], c[i], clamp(d - 1)));
  const SKY = key([1, 1, 1], [1.5, .50, .22], [.07, .10, .27]), HILL = key([1, 1, 1], [.80, .42, .30], [.10, .16, .30]);
  let M = {}, stickerMesh = new Map(), shown = null, pasted = -9, hang = M4.id();

  // ---- 平たい形の道具（XY 平面、表は +z） ----
  const fan = (B, P, z = 0) => { const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; B.tri([c[0], c[1], z], [p[0], p[1], z], [q[0], q[1], z]); }); };
  const rect = (B, x0, y0, x1, y1, z = 0) => { B.tri([x0, y0, z], [x1, y0, z], [x1, y1, z]).tri([x0, y0, z], [x1, y1, z], [x0, y1, z]); };
  const prism = (B, P, t) => { fan(B, P, t / 2); B.save().turn('y', PI); fan(B, P.map(p => [-p[0], p[1]]).reverse(), t / 2); B.load(); P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = [p[0], p[1], t / 2], b = [q[0], q[1], t / 2], c = [q[0], q[1], -t / 2], d = [p[0], p[1], -t / 2]; B.tri(a, d, c).tri(a, c, b); }); };
  const polar = (f, n = 40, x = 0, y = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * T, r = f(a); return [x - Math.sin(a) * r, y + Math.cos(a) * r]; });
  const circ = (r, x = 0, y = 0, sx = 1, n = 28) => polar(() => r, n).map(p => [x + p[0] * sx, y + p[1]]);
  const star = (r, inner = .54, n = 40) => polar(a => { const k = Math.abs(((a * 5 / T + .5) % 1) - .5) * 2, w = PI / 5, t = k * w; return r * Math.min(.93, inner * Math.sin(w) / (inner * Math.sin(w - t) + Math.sin(t))); }, n);
  // 外へふくらませる（シールの白いふち）
  const grow = (P, d) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [p[0] + y / l * d, p[1] - x / l * d]; });

  // 点の位置から色を決め直す（なめらかな色の移り変わり用）
  const shade = (b, f) => { for (let i = 0; i < b.pos.length; i += 3) b.col.set(f(b.pos[i], b.pos[i + 1], b.pos[i + 2]), i); return b; };

  // ---- シール8種。[色, 形, 重なりの段]。大きさは半径1 ----
  const heart = Array.from({ length: 40 }, (_, i) => { const a = -i / 40 * T; return [16 * Math.sin(a) ** 3 / 17, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 + .1]; });
  const STICKER = [
    c => [[c ? '#ff8a5c' : '#ffc928', star(1.05, .56), 0], [c ? '#ffb48f' : '#ffe27a', star(.55, .56), 1]],
    c => [[c ? '#ffa63d' : '#ff86a8', polar(a => .62 + .36 * Math.abs(Math.sin(a * 2.5)) ** .7, 50), 0], ['#fff0a8', circ(.3), 1]],
    c => [[c ? '#ff7fb0' : '#f2505c', heart, 0], ['#ffc9cf', circ(.13, -.42, .42, 1.3), 1]],
    c => { const k = c ? '#4aa3e8' : '#8a63d2'; return [[k, circ(.36, -.42, -.55, 1.25), 0], [k, circ(.36, .5, -.35, 1.25), 0], [k, [[-.17, -.55], [.0, -.55], [.0, .72], [-.17, .72]], 0], [k, [[.75, -.35], [.92, -.35], [.92, .95], [.75, .95]], 0], [k, [[-.17, .38], [.92, .62], [.92, .98], [-.17, .74]], 0]]; },
    c => { const n = c ? '#7a5cc0' : '#3d5fb8'; return [[n, circ(.98), 0], ['#ffe16b', circ(.68, -.08, -.02), 1], [n, circ(.55, .26, .14), 2], ['#fff6c8', star(.17).map(p => [p[0] + .42, p[1] + .22]), 3]]; },
    c => { const k = c ? '#ffc0d4' : '#8fd3f7'; return [[k, circ(.42, -.52, -.12), 0], [k, circ(.58, .02, .14), 0], [k, circ(.42, .56, -.08), 0], [k, [[-.55, -.54], [.58, -.5], [.58, .1], [-.55, .1]], 0], ['#ffffff', circ(.13, -.12, .36, 1.6), 1]]; },
    c => [['#fff3d8', [[-.3, -.85], [.3, -.85], [.36, -.7], [.27, .1], [-.27, .1], [-.36, -.7]], 0], [c ? '#ff9d3c' : '#ee4f4a', [...Array.from({ length: 25 }, (_, i) => { const a = i / 24 * PI; return [Math.cos(a) * .98, Math.sin(a) * .95 - .02]; }), [-.8, -.2], [.8, -.2]], 1], ['#ffffff', circ(.17, -.42, .35), 2], ['#ffffff', circ(.21, .22, .5), 2], ['#ffffff', circ(.12, .6, .14), 2]],
    c => [['#8a5a34', [[-.07, .5], [.07, .5], [.13, 1.02], [-.0, 1.04]], 0], ['#5fbf4e', circ(.19, .36, .86, 1.7), 0], [c ? '#8fce45' : '#ee3f45', polar(a => .88 - .24 * Math.exp(-((Math.min(a, T - a) / .42) ** 2)) - .1 * Math.exp(-(((a - PI) / .35) ** 2)), 44, 0, -.12), 1], ['#ffd6d2', circ(.12, -.45, .2, .8), 2]],
  ];
  const putSticker = (B, i) => {
    let lift = 0;
    for (const [c, P, k] of STICKER[i % 8](i >> 3 & 1)) if (!k) { B.mat({ color: '#ffffff', rough: .35 }); fan(B, grow(P, .15), 0); }
    STICKER[i % 8](i >> 3 & 1).forEach(([c, P, k], j) => { B.mat({ color: c, rough: .28 }); fan(B, P, .02 + k * .02); });
  };
  /** i 枚目の置き場所。箱の前の面に9枚、次の9枚はふたの板に貼る。19枚目からは少しずらして重ねる。
      まん中は上がふたの星、下が前のおもちゃに隠れるので最後にする */
  const FRONT = [[-.44, .78, .19], [.44, .79, .19], [.87, .77], [-.87, .78], [.86, .39], [-.86, .4], [.43, .38], [-.43, .39], [0, .42]], LID = [[-.49, 5], [.49, 5], [0, 3], [-1.01, 5, .145], [1.01, 3, .145], [.42, 3], [-.42, 3], [1.01, 5, .145], [-1.01, 3, .145]];
  const slot = i => { const n = i % 18, lay = i / 18 | 0, lid = n > 8, p = lid ? LID[n - 9] : FRONT[n], j = Math.sin(i * 12.9); return { lid, x: p[0] + (lid ? 0 : j * .02) + lay * .1 * (p[0] > 0 ? -1 : 1), y: p[1], a: j * .22, s: (p[2] || (lid ? .165 : .178)) * (lay ? .85 : 1), k: lay * .008 + n * .0003 }; };
  const slotMat = (i, k = 1) => { const s = slot(i), z = M4.trs(0, 0, 0, 0, 0, s.a, s.s * k, s.s * k, .1), q = (s.y / 6) * HALF; return M4.mul(s.lid ? M4.mul(M4.trs(s.x, CY, .8, q), M4.trs(0, R + .004 + s.k, 0, -PI / 2)) : M4.trs(s.x, s.y, .775 + s.k), z); };
  /** n 枚ぶんを、箱用とふた用の2つの形にまとめる。枚数が変わるのは1周に1回だけ */
  const stickers = n => {
    if (!stickerMesh.has(n)) stickerMesh.set(n, [false, true].map(lid => { const B = Mesh(); for (let i = 0; i < n; i++) if (slot(i).lid === lid) { const s = slot(i); B.save(); s.lid ? B.move(s.x, CY, .8).turn('x', s.y / 6 * HALF).move(0, R + .004 + s.k, 0).turn('x', -PI / 2) : B.move(s.x, s.y, .775 + s.k); B.turn('z', s.a).scale(s.s, s.s, .1); putSticker(B, i); B.load(); } return B.count ? GL.mesh(B.build()) : null; }));
    return stickerMesh.get(n);
  };

  // ---- 床と敷物 ----
  // 敷物の面を y=0 にそろえ、床板をほんの少し下げる。おもちゃの足が布に埋まらない
  function floor() {
    const B = Mesh().mat({ color: '#dba96c', rough: .42, pat: 5 });
    B.tri([-11, -.035, 11], [11, -.035, 11], [11, -.035, -5.3]).tri([-11, -.035, 11], [11, -.035, -5.3], [-11, -.035, -5.3]);
    B.mat({ color: '#c98f55', rough: .4, pat: 1 }).save().move(0, -.09, -5.32).box(22, .16, .14, .05, 1).load();   // 壁が下りた時に見える床のふち
    return B.build();
  }
  function rug() {
    const B = Mesh(), ring = (a, b, c, y = 0) => B.mat({ color: c, rough: .95, pat: 2 }).lathe([[b, y], [a, y]], 72);
    const CREAM = '#f3e6cf', MAIN = '#b7b6e0', SOFT = '#c6c6e8', PINK = '#eab5b0', MINT = '#b5dccf';
    ring(0, .95, SOFT); ring(.95, 1.05, CREAM); ring(1.05, 1.75, MAIN); ring(1.75, 1.87, CREAM); ring(1.87, 2.75, SOFT); ring(2.75, 2.87, CREAM); ring(2.87, 3.75, MAIN); ring(3.75, 3.87, CREAM); ring(3.87, 4.42, MINT); ring(4.42, 4.7, PINK);
    const dot = (r, n, s, c, off = 0) => { B.mat({ color: c, rough: .95, pat: 2 }); for (let i = 0; i < n; i++) { const a = (i + off) / n * T; B.save().move(Math.sin(a) * r, .004, Math.cos(a) * r).disc(s, 12).load(); } };
    dot(4.14, 44, .085, CREAM); dot(3.31, 26, .06, SOFT); dot(2.31, 18, .06, MAIN);
    B.mat({ color: CREAM, rough: .95, pat: 2 }); for (let i = 0; i < 8; i++) B.save().turn('y', i / 8 * T).move(0, .003, .42).scale(.16, 1, .28).disc(1, 16).load();   // まん中の花
    dot(4.72, 72, .235, CREAM); B.mat({ color: '#e39a92', rough: .95, pat: 2 }).save().turn('x', PI / 2).torus(4.7, .045, T, 96, 8).load();
    return B.build();
  }

  // ---- 奥の壁（窓わく・棚・旗までひとまとめ） ----
  function wall() {
    const B = Mesh(), Z = -5;
    const A = '#d3e9e2', C = '#dcefe8';
    for (let i = 0; i < 40; i++) { const x = -10 + i * .5; B.mat({ color: i & 1 ? A : C, rough: .95, pat: 3 }); rect(B, x, .9, x + .5, WALL_H, Z); }
    B.mat({ color: '#eaf6f0', rough: .95 }); for (let i = 1; i < 40; i += 2) for (let j = 0; j < 7; j++) fan(B, circ(.055, -9.75 + i * .5, 1.35 + j * .56 + (i & 2 ? .28 : 0), 1, 10), Z + .004);
    // 腰板
    B.mat({ color: '#fbf1df', rough: .55 }); for (let i = 0; i < 40; i++) B.save().move(-9.75 + i * .5, .5, Z).box(.485, 1, .08, .025, 1).load();
    B.save().move(0, 1.02, Z + .04).box(20, .1, .16, .04, 1).load().save().move(0, .1, Z + .04).box(20, .24, .14, .04, 1).load();
    B.save().move(0, WALL_H, Z).box(20, .2, .24, .07, 1).load();
    // 窓わく
    const { x, y, w, h } = WIN;
    B.mat({ color: '#fffaf0', rough: .4 }); for (const k of [-1, 1]) { B.save().move(x + k * (w / 2 + .05), y, Z + .1).box(.15, h + .25, .2, .04, 2).load().save().move(x, y + k * (h / 2 + .05), Z + .1).box(w + .25, .15, .2, .04, 2).load(); }
    B.save().move(x, y, Z + .08).box(.07, h, .09, .025, 1).load().save().move(x, y + .1, Z + .08).box(w, .07, .09, .025, 1).load().save().move(x, y - h / 2 - .12, Z + .18).box(w + .55, .09, .36, .035, 2).load();
    // カーテン：まん中を結んだひだを、管を並べて作る
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) {
      const top = x + k * (w / 2 + .22 - i * .13), tie = x + k * (w / 2 + .2 - i * .045), bot = x + k * (w / 2 + .24 - i * .085), path = [];
      for (let j = 0; j <= 14; j++) { const v = j / 14, e = v < .62 ? ease(v / .62) : ease((v - .62) / .38); path.push([v < .62 ? mix(top, tie, e) : mix(tie, bot, e), mix(y + h / 2 + .2, y - h / 2 - .02, v), Z + .27 + (i & 1) * .03]); }
      B.mat({ color: i & 1 ? '#ffe2a6' : '#ffe9bb', rough: .95, pat: 2 }).tube(path, v => .085 - .04 * Math.exp(-(((v - .62) / .1) ** 2)), 8);
    }
    B.mat({ color: '#f0a08c', rough: .8 }); for (const k of [-1, 1]) B.save().move(x + k * (w / 2 + .11), y + h / 2 + .2 - .62 * (h + .22), Z + .28).scale(1, .55, .7).sphere(.15, 14).load();
    B.mat({ color: '#d9a066', rough: .45, pat: 1 }).tube([[x - w / 2 - .42, y + h / 2 + .22, Z + .28], [x + w / 2 + .42, y + h / 2 + .22, Z + .28]], .04, 10); for (const k of [-1, 1]) B.save().move(x + k * (w / 2 + .45), y + h / 2 + .22, Z + .28).sphere(.085, 14).load();
    // 棚と本と積み木。淡い色にして、おもちゃより目立たせない
    B.mat({ color: '#dcae7a', rough: .5, pat: 1 }).save().move(4.05, 1.36, Z + .22).box(2.7, .09, .44, .035, 2).load(); for (const k of [-1, 1]) B.save().move(4.05 + k * .95, 1.25, Z + .14).box(.09, .2, .26, .03, 1).load();
    const Y = 1.405; let bx = 2.98;
    [['#e9a79b', .15, .52], ['#a9cbe6', .11, .44], ['#f1d592', .17, .56], ['#aed3b4', .12, .48], ['#c9b7e2', .14, .53]].forEach(([c, bw, bh]) => { B.mat({ color: c, rough: .6 }).save().move(bx + bw / 2, Y + bh / 2, Z + .22).box(bw, bh, .32, .025, 1).load().mat({ color: '#fbf3e2', rough: .7 }).save().move(bx + bw / 2, Y + bh * .74, Z + .383).box(bw * .72, .05, .01, .004, 1).load(); bx += bw + .012; });
    B.mat({ color: '#f3bfa6', rough: .6 }).save().move(bx + .16, Y + .245, Z + .22).turn('z', .26).box(.12, .48, .32, .025, 1).load();
    B.mat({ color: '#b9d8e6', rough: .5 }).save().move(4.42, Y + .13, Z + .22).turn('y', .3).box(.26, .26, .26, .035, 2).load().mat({ color: '#f3d99a', rough: .5 }).save().move(4.74, Y + .13, Z + .2).turn('y', -.2).box(.26, .26, .26, .035, 2).load();
    B.mat({ color: '#efb0a2', rough: .5 }).save().move(4.58, Y + .26, Z + .21).turn('y', .1); prism(B, [[-.17, 0], [.17, 0], [0, .24]], .24); B.load();
    B.mat({ color: '#b7dabb', rough: .5 }).save().move(5.12, Y, Z + .22).lathe([[0, 0], [.12, 0], [.12, 0], [.12, .32], [.12, .32], [0, .32]], 24).load();
    // 三角旗
    const P = []; for (let i = 0; i <= 24; i++) { const v = i / 24 * 2 - 1; P.push([3.98 + v * 2.08, 2.42 + .27 * v * v, Z + .05]); } B.mat({ color: '#fffaf0', rough: .8 }).tube(P, .016, 6).mat({ color: '#d9a066', rough: .45 }); for (const k of [-1, 1]) B.save().move(3.98 + k * 2.08, 2.7, Z + .05).sphere(.06, 12).load();
    ['#f2a598', '#f6d68c', '#a8d8c0', '#a9cdec', '#d3bdea', '#f7c3a0', '#b9dc9e', '#f3b3c4'].forEach((c, i) => { const v = (i + .5) / 8 * 2 - 1; B.mat({ color: c, rough: .9, pat: 2 }).save().move(3.98 + v * 2.08, 2.41 + .27 * v * v, Z + .06).turn('z', v * .2); prism(B, [[-.19, 0], [0, -.4], [.19, 0]], .02); B.load(); });
    return B.build();
  }
  // 窓の外。上から下への色の移り変わりは形に持たせ、時刻は tint でかける
  function sky() {
    const B = Mesh().mat({ rough: 1, emit: .5 }), { x, y, w, h } = WIN, Z = -4.985, a = [.22, .52, .92], b = [.72, .90, 1];
    rect(B, x - w / 2, y - h / 2, x + w / 2, y + h / 2, Z);
    B.mat({ color: '#ffffff', rough: 1, emit: .5 }); for (const [cx, cy, s] of [[-.62, .38, .8], [.55, .2, .62]]) for (const [px, py, r] of [[-.2, 0, .1], [0, .05, .15], [.2, 0, .11], [0, -.03, .1]]) fan(B, circ(r * s, x + cx + px * s, y + cy + py * s, 1.25, 18), Z + .006);
    return shade(B.build(), (px, py, pz) => pz > Z + .003 ? [1, 1, 1] : a.map((k, j) => mix(b[j], k, (py - y) / h + .5)));
  }
  function hills() {
    const B = Mesh(), { x, y, w, h } = WIN, Z = -4.955, N = 24;
    for (const [c, f, z] of [['#a9dba0', u => .5 + .1 * Math.sin(u * 5 + .6), 0], ['#7fc77e', u => .3 + .1 * Math.sin(u * 4.2 + 3.4), .008]]) { B.mat({ color: c, rough: 1, emit: .3 }); for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, X = u => x - w / 2 + u * w, b = y - h / 2; B.tri([X(u0), b, Z + z], [X(u1), b, Z + z], [X(u1), b + f(u1), Z + z]).tri([X(u0), b, Z + z], [X(u1), b + f(u1), Z + z], [X(u0), b + f(u0), Z + z]); } }
    return B.build();
  }
  const orb = () => { const B = Mesh().mat({ color: '#ffffff', rough: 1, emit: .3 }); fan(B, circ(1, 0, 0, 1, 36)); return B.build(); };

  // ---- 電球かざり ----
  // 壁から離すと影だけが別の所に落ちてしみに見える。壁ぎわに掛ける
  const LZ = -4.855, wire = x => 3.74 - .5 * (1 - ((Math.abs(x) - 3.05) / 3.05) ** 2), lampAt = i => { const x = (i < 8 ? -1 : 1) * (.4 + (i < 8 ? 7 - i : i - 8) * .72); return [x, wire(x) - .19, LZ]; };
  function string() {
    const B = Mesh().mat({ color: '#5d7a62', rough: .7 }), P = []; for (let i = 0; i <= 96; i++) { const x = -9.15 + i / 96 * 18.3; P.push([x, Math.abs(x) > 6.1 ? 3.74 - .5 * (1 - ((Math.abs(x) - 9.15) / 3.05) ** 2) : wire(x), LZ]); }
    B.tube(P, .018, 6); for (const x of [-6.1, 0, 6.1]) B.tube([[x, 3.73, LZ], [x, 9, LZ]], .014, 6);
    B.mat({ color: '#e8b84a', rough: .3, metal: 1 }); for (let i = 0; i < 16; i++) { const p = lampAt(i); B.save().move(p[0], p[1] + .1, LZ).lathe([[.075, 0], [.07, .05], [.05, .08], [.02, .1]], 14).load(); }
    return B.build();
  }

  // ---- おもちゃ箱。原点は箱の中心の床。塗りは白で作り、tint で周回の色にする ----
  const WOOD = { color: '#dba25f', rough: .38, pat: 1 }, GOLD = { color: '#ffcf55', rough: .28 }, CREAM = { color: '#fff1d6', rough: .35 };
  const at = (B, x, y, z, w, h, d, r, s = 2) => B.save().move(x, y, z).box(w, h, d, r, s).load();
  function boxPaint() { const B = Mesh().mat({ color: '#ffffff', rough: .3 }); for (const k of [-1, 1]) { at(B, 0, .61, k * .72, 2.4, 1, .1, .03); at(B, k * 1.22, .61, 0, .1, 1, 1.44, .03); } return B.build(); }
  function boxTrim() {
    const B = Mesh().mat(WOOD); at(B, 0, .15, 0, 2.66, .15, 1.66, .06);
    for (const k of [-1, 1]) { at(B, 0, 1.09, k * .73, 2.62, .13, .15, .05); at(B, k * 1.23, 1.09, 0, .15, .13, 1.5, .05); for (const j of [-1, 1]) at(B, k * 1.22, .62, j * .72, .2, 1.02, .2, .075, 3); }
    B.mat(CREAM); for (const k of [-1, 1]) for (const j of [-1, 1]) B.save().move(k * 1.1, .07, j * .62).scale(1, .75, 1).sphere(.12, 16).load();
    B.mat(GOLD); for (const k of [-1, 1]) for (const y of [.36, .88]) B.save().move(k * 1.22, y, .82).scale(1, 1, .5).sphere(.045, 12).load();
    return B.build();
  }
  // ふたの原点は後ろの下のふち（蝶番）。前は +z
  const R = .982, CY = -.522, HALF = .885, arc = (B, x, w, t, r, n, col) => { for (let i = 0; i < n; i++) { const a = ((i + .5) / n * 2 - 1) * HALF; if (col) B.mat(col(i)); B.save().move(x, CY + r * Math.cos(a), .8 + r * Math.sin(a)).turn('x', a).box(w, t, 2 * r * HALF / n + .012, Math.min(t * .42, .03), n > 8 ? 1 : 2).load(); } };
  function lidPaint() { const B = Mesh(); arc(B, 0, 2.44, .09, R - .045, 6, i => ({ color: i & 1 ? '#ffffff' : '#ececec', rough: .3 })); return B.build(); }
  function lidTrim() {
    const B = Mesh().mat(WOOD), S = Array.from({ length: 17 }, (_, i) => { const a = HALF - i / 16 * HALF * 2; return [Math.sin(a) * (R + .03), CY + Math.cos(a) * (R + .03)]; });
    for (const k of [-1, 1]) { at(B, 0, .055, .8 + k * .75, 2.66, .11, .14, .045); at(B, k * 1.25, .055, .8, .15, .11, 1.6, .045); B.save().move(k * 1.25, .02, .8).turn('y', -PI / 2); prism(B, S, .13); B.load(); }
    B.mat(GOLD); for (const k of [-1, 1]) { arc(B, k * .78, .15, .03, R + .012, 12); B.save().move(k * .78, .0, -.02).turn('z', PI / 2).lathe([[0, -.13], [.05, -.13], [.05, -.13], [.05, .13], [.05, .13], [0, .13]], 14).load(); }
    B.mat(CREAM).save().move(0, .0, 1.63).turn('x', PI / 2).lathe([[.27, 0], [.27, .025], [.24, .05], [.24, .05], [0, .05]], 32).load();   // 星の印
    B.mat({ color: '#ffb21c', rough: .25 }).save().move(0, -.005, 1.69); prism(B, star(.235, .56, 20), .07); B.load();
    return B.build();
  }
  const inside = () => { const B = Mesh().mat({ rough: 1, emit: .2 }); B.save().turn('x', -PI / 2); for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) rect(B, -1.18 + 2.36 * i / 12, -.68 + 1.36 * j / 8, -1.18 + 2.36 * (i + 1) / 12, -.68 + 1.36 * (j + 1) / 8, .82); B.load(); const a = hex('#ffe48a'), b = hex('#e8842c'); return shade(B.build(), (x, y, z) => { const k = clamp(Math.hypot(x / 1.2, z / .75)); return a.map((v, i) => mix(v, b[i], k * k)); }); };

  return {
    build() { for (const [k, f] of Object.entries({ floor, rug, wall, sky, hills, orb, string, boxPaint, boxTrim, lidPaint, lidTrim, inside })) M[k] = GL.mesh(f()); stickers(0); },
    /** 電球の中心。最後に描いた時の open で上がった分もふくむ */
    lamp: i => M4.apply(hang, lampAt(i)),
    mouth: (boxZ = -2.7) => [0, MOUTH, boxZ],
    /** stickers は端数も受ける（5.4 → 5枚と、貼られかけの6枚目） */
    draw({ t = 0, day = 0, open = 0, lamps = [], lid = 0, shake = 0, boxZ = -2.7, round = 0, stickers: n = 0, rug: showRug = 1 } = {}) {
      // 夜の見上げカメラで電線が星の絵を横切らないよう、壁が下りるのに合わせて上へよけ、たるみも浅くする
      const o = clamp(open), sag = 1 - .3 * o; hang = M4.trs(0, 2.95 * o + 3.74 * (1 - sag), 0, 0, 0, 0, 1, sag, 1);
      // 枚数が増えた瞬間から、最後の1枚をぽんと貼る
      if (shown !== null && n > shown) pasted = t; shown = n; if (n >= 1 && t - pasted < .7 && t >= pasted) n -= 1 - Math.max(.002, (t - pasted) / .7);
      const I = M4.id(); GL.draw(M.floor, I); if (showRug) GL.draw(M.rug, M4.trs(0, 0, .1));
      if (open < 1) {
        const dy = -ease(clamp(open)) * (WALL_H + .3), W = M4.trs(0, dy, 0), out = 1 - clamp(day - 1) * .5; GL.draw(M.wall, W);
        GL.draw(M.sky, W, { tint: SKY(day), glow: mix(.35, 0, clamp(day)) * out }); GL.draw(M.hills, W, { tint: HILL(day) });
        // 日は右上から丘へ沈み、入れかわりに月がのぼる
        const sun = day < 1.4, u = clamp(day), v = sun ? clamp((day - 1) / .4) : ease(clamp((day - 1.4) / .6)), p = sun ? [WIN.x + mix(.28, .5, u), WIN.y + mix(.34, -.06, u) - v * .55] : [WIN.x - .45, WIN.y + mix(-.6, .3, v)], r = sun ? mix(.14, .2, u) : .14;
        GL.draw(M.orb, M4.trs(p[0], p[1] + dy, -4.97, 0, 0, 0, r, r, 1), { tint: sun ? [1, mix(.80, .60, u), mix(.30, .16, u)] : [1, .93, .72], glow: mix(.3, .9, sun ? u : 0) });
        if (day > 1.4) [[.2, .44], [.72, .26], [-.12, .2], [-.72, .02], [.42, .04]].forEach(([x, y], i) => GL.spark({ x: WIN.x + x, y: WIN.y + y + dy, z: -4.9, size: .07, c: [1, .95, .8], a: (day - 1.4) * (.8 + .4 * Math.sin(t * 2 + i * 2)), kind: 1 }));
      }
      GL.draw(M.string, hang);
      for (let i = 0; i < 16; i++) {
        const p = Room.lamp(i), on = clamp(lamps[i] || 0), c = BULB[i % 6], tw = 1 + .1 * Math.sin(t * 2.2 + i * 1.9);
        // 明るくすると白へ飛びやすいので、灯った色は濃いめにする
        GL.ball({ x: p[0], y: p[1], z: p[2], r: .125 + .012 * on, c: c.map(v => mix(v * .62 + .06, v ** 1.35, on)), glow: on * .55 * tw });
        if (on > .01) { GL.spark({ x: p[0], y: p[1], z: p[2] + .16, size: .62 * tw, c: c.map(v => v ** 1.3), a: .3 * on, kind: 0 }); }
      }
      // 箱：がたがた＝左右の足で交互に跳ね、ふたが少し遅れて浮く
      const s = clamp(shake), hop = Math.abs(Math.sin(t * 15)) * .09 * s, m = M4.trs(0, hop, boxZ, 0, Math.sin(t * 7.5) * .03 * s, Math.sin(t * 15) * .035 * s, 1, 1 + Math.sin(t * 30) * .02 * s, 1), tint = PAINT[(round % 4 + 4) % 4], L = clamp(lid);
      const a = L * 1.72 + Math.abs(Math.sin(t * 15 - .7)) * .11 * s * (1 - L), lm = M4.mul(m, M4.trs(0, MOUTH, HINGE, -a));
      GL.draw(M.boxPaint, m, { tint }); GL.draw(M.boxTrim, m); GL.draw(M.lidPaint, lm, { tint }); GL.draw(M.lidTrim, lm);
      const whole = Math.min(36, Math.floor(n + 1e-6)), rest = n - whole; stickers(whole).forEach((g, i) => { if (g) GL.draw(g, i ? lm : m); });
      if (rest > .001 && whole < 36) { M['s' + whole] ||= (() => { const B = Mesh(); putSticker(B, whole); return GL.mesh(B.build()); })(); const k = ease(clamp(rest)); GL.draw(M['s' + whole], M4.mul(slot(whole).lid ? lm : m, slotMat(whole, k * (1 + .9 * Math.sin(k * PI)))), { glow: (1 - k) * .8 }); }
      const leak = clamp(a * 1.6); if (leak > .01) {
        GL.draw(M.inside, m, { glow: leak * .25 }); const q = M4.apply(m, [0, 1.1, .1]), warm = [1, .72, .3];
        GL.spark({ x: q[0], y: q[1] + .25 * L, z: q[2] + .2, size: 1.5, c: warm, a: .22 * leak, kind: 0 }); for (const k of [-1, 1]) GL.spark({ x: q[0] + k * .7, y: q[1], z: q[2] + .1, size: .9, c: warm, a: .14 * leak, kind: 0 });
        if (L > .15) for (let i = 0; i < 7; i++) { const v = (t * .45 + i * .377) % 1, x = Math.sin(i * 4.7) * .95 + Math.sin(t * 1.3 + i) * .06; GL.spark({ x: q[0] + x, y: q[1] + v * 1.15, z: q[2] + Math.cos(i * 2.9) * .35, size: .09 + .05 * Math.sin(i * 3), c: [1, .86, .5], a: Math.sin(v * PI) * .9 * L, kind: 1 }); }
      }
    },
  };
})();
