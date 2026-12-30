/* 紙ぶくろの子。平たい三角の面を少しずつ傾けて、折れた紙に見せる。
 * たたいた瞬間だけ「つぶれた形」に差しかえる。のびちぢみだけではゴムに見えるため。 */
(() => {
  'use strict';
  const KI = '#f4efe4', AKA = '#ef7d6b', S = .48, FY = .53, LOW = .74, PUFF = .06;
  const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rnd = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  const zig = v => Math.abs(((v % 1) + 1) % 1 - .5) * 4 - 1;
  const halfW = y => .425 + .05 * Math.sin(clamp(y / 1.2) * 2.8), halfD = y => .3 + .045 * Math.sin(clamp(y / .9) * 3) - .05 * clamp((y - .55) / .6);
  // 口のふちの高さ。前は折り返すので低く、後ろは立てたまま高い
  const F0 = 1.08, F1 = 1.27, RIM = [() => F0, a => mix(F0, F1, (a + 1) / 2), () => F1, a => mix(F1, F0, (a + 1) / 2)];
  /** side 0前 1右 2後ろ 3左、a は左端-1〜右端1、out は外へずらす量 */
  const skin = (side, a, y, out = 0) => {
    const w = halfW(y) + out, d = halfD(y) + out, puff = PUFF * (1 - a * a) * clamp(y * 6 + .3) * clamp((1.35 - y) * 2), g = (1 - Math.abs(a)) * mix(-.05, .2, clamp((y - .12) / .95));
    return side === 0 ? [a * w, y, d + puff] : side === 1 ? [w - g, y, -a * d] : side === 2 ? [-a * w, y, -d - puff] : [g - w, y, a * d];
  };
  // しわ。まっすぐな折り目を向きを変えて重ねる。でたらめなでこぼこだと、紙ではなく岩に見える
  const FOLD = [[1.1, 1.5, .03], [-1.6, 1.0, .026], [.4, -2.6, .012]];
  const crease = (side, x, y) => FOLD.reduce((s, [u, v, k], i) => s + k * zig(u * x + v * y + side * .37 + i * .29), 0);
  // 網の点を近くの折り目の上へ寄せる。折り目が網の目に沿ってがたつくのを防ぐ
  const snap = (side, x, y, near) => {
    let best = near, to = [x, y];
    FOLD.forEach(([u, v], i) => { const f = u * x + v * y + side * .37 + i * .29, l = u * u + v * v, d = (f - Math.round(f * 2) / 2) / l, k = Math.abs(d) * Math.sqrt(l); if (k < best) { best = k; to = [x - d * u, y - d * v]; } });
    return to;
  };
  const quad = (m, p, q, r, s, flip) => flip ? m.tri(p, q, s).tri(q, r, s) : m.tri(p, q, r).tri(p, r, s);

  /** 法線を、ならした向きと面そのものの向きの間にする。k=1 で折り紙のような角、0 で布のような丸み */
  const soft = (b, end, k) => {
    const { pos: p, nrm: n, idx } = b;
    for (let t = 0; t < end; t += 3) {
      const v = i => [0, 1, 2].map(c => p[idx[t + i] * 3 + c]), [a, q, r] = [v(0), v(1), v(2)], u = q.map((x, i) => x - a[i]), w = r.map((x, i) => x - a[i]);
      const f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...f) || 1;
      for (let i = 0; i < 3; i++) { const o = idx[t + i] * 3, g = [0, 1, 2].map(c => mix(n[o + c], f[c] / l, k)), h = Math.hypot(...g) || 1; g.forEach((x, c) => { n[o + c] = x / h; }); }
    }
    return b;
  };

  function bag(crush) {
    const m = Mesh();
    const at = (side, a, y, out = 0) => {
      const p = skin(side, a, y, out), x = side % 2 ? p[2] : p[0], in_ = 1 - Math.pow(Math.abs(a), 8), corner = (side + (a > 0 ? 1 : 0)) % 4;
      // 顔のまわりは目が埋もれないように浅く、口もとは折り返しを突きぬけないように浅くする
      const calm = (side === 0 ? clamp(Math.hypot(a * 1.05, (y - FY) * 2.6) - .3, .2, 1) : 1) * clamp((RIM[side](a) - y) * 6, .25, 1) * clamp(y * 9);
      let o = crease(side, x, y) * in_ * calm; const e = .01 * zig(y * 2.3 + corner * .31) * clamp(y * 9) * (1 - in_) * (crush ? 3 : 1);
      if (crush) o += calm * (.042 * zig(y * 3.4 + a * .45 + side * .2) + .02 * zig(x * 2.2 + y * 2.6)) * in_;
      p[side % 2 ? 0 : 2] += o * (side === 0 || side === 1 ? 1 : -1); p[0] += Math.sign(p[0]) * e; p[2] += Math.sign(p[2]) * e;
      if (crush) { const t = .12 * Math.sin((y - FY) * 5), q = p[0]; p[0] = q * Math.cos(t) + p[2] * Math.sin(t) * .5 + .03 * Math.sin((y - FY) * 7); p[1] = Math.max(0, y * LOW + .02 * zig(a * 1.3 + side * .4) * clamp(y * 3) * in_); }
      return p;
    };
    const walls = (out, inside, COL, ROW, from) => {
      for (let side = 0; side < 4; side++) {
        const n = COL[side % 2], P = [];
        for (let j = 0; j <= ROW; j++) P.push(Array.from({ length: n + 1 }, (_, i) => {
          let a = i / n * 2 - 1, v = from + (1 - from) * j / ROW; const top = RIM[side](a), y = top * v, half = (side % 2 ? -halfD(y) : side ? -halfW(y) : halfW(y));
          if (!inside && i % n && j % ROW && !(side % 2 && i === n / 2)) { const [x2, y2] = snap(side, a * half, y, .9 * Math.abs(half) / n); a = x2 / half; v = y2 / top; }
          const p = at(side, a, top * v - (side === 2 && i % 2 ? .085 * clamp((v - .8) / .2) : 0), out - (inside ? (crush ? .06 : .035) * clamp((1 - v) * 9) : 0)); p.a = a; p.y = top * v; return p;   // 後ろの口はぎざぎざ
        }));
        for (let j = 0; j < ROW; j++) {
          // 袋の中は奥ほど暗い。光の計算だけでは箱の内側が明るくなりすぎる
          if (inside) { const k = Math.pow(j / ROW, 1.6) * .72 + .14; m.mat({ color: hex(AKA).map((v, i) => v * k * (i ? .8 : 1)), rough: .95, pat: 3 }); }
          for (let i = 0; i < n; i++) { const [p, q, r, s] = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], off = (g, h) => { const c = at(side, (g.a + h.a) / 2, (g.y + h.y) / 2, 0); return Math.hypot(...c.map((v, k) => v - (g[k] + h[k]) / 2)); }, f = inside ? (i + j) % 2 : off(q, s) < off(p, r); inside ? quad(m, q, p, s, r, !f) : quad(m, p, q, r, s, f); }
        }
      }
    };
    m.mat({ color: KI, rough: .92, pat: 3 }); walls(0, false, [16, 10], 16, 0);
    const outer = m.count; m.warp(p => p);   // 面どうしの法線をならす。このあと soft で少しだけ角を戻す
    const h = [[0, -1], [0, 1], [2, -1], [2, 1]].map(([s, a]) => at(s, a, 0)); quad(m, h[3], h[2], h[1], h[0]);
    walls(-.016, true, [16, 6], 6, .55);

    // 赤い折り返し。前と左右を外へ折り、下のふちをぎざぎざに切る
    for (const side of [3, 0, 1]) {
      const n = side ? 10 : 16, P = [];
      for (let j = 0; j < 5; j++) {
        P.push([]);
        for (let i = 0; i <= n; i++) {
          const a = i / n * 2 - 1, top = RIM[side](a), y = [top - .001, top + .014, top - .004, top - .1, top - .175 - (i % 2 ? .055 : 0)][j], out = [-.014, .008, .028, .036, .052][j] + (crush && j > 1 ? .03 : 0);
          P[j].push(at(side, a, y, out + .006 * (j > 2 ? rnd(side + 5, i % n ? i : 0, j) : 0)));
        }
      }
      m.mat({ color: AKA, rough: .85, pat: 3 });
      for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) quad(m, P[j + 1][i], P[j + 1][i + 1], P[j][i + 1], P[j][i], i % 2);
    }
    // かざぐるまの棒
    const t = crush ? LOW : 1; m.mat({ color: '#e7c391', rough: .6, pat: 1 }).tube([[.2, .55 * t, -.13], [.27, 1 * t, -.12], PIN.map((v, i) => i === 1 ? v * t : v)], .016, 8);
    return soft(m.build(), outer, .65);
  }
  const PIN = [.29, 1.29, -.1];

  /** かざぐるま。四角い紙の角を1つおきに真ん中へ折った、本物と同じ折り方 */
  function wheel() {
    const m = Mesh(), R = .245;
    for (let k = 0; k < 4; k++) {
      m.save().turn('z', k * Math.PI / 2); const C = [0, 0, .01], K = [R, 0, .012], M = [R / 2, R / 2, .02], H = [0, R / 2, .075], T = [0, 0, .06], B = [.012, .012, .055];
      m.mat({ color: k % 2 ? '#56b8e6' : '#f7c948', rough: .85, pat: 3 }).tri(C, K, M).tri(C, M, H);
      m.mat({ color: '#fffaf0', rough: .85, pat: 3 }).tri(H, B, M).tri(M, T, K.map((v, i) => i === 2 ? .02 : v * .12)); m.load();
    }
    return m.mat({ color: AKA, rough: .35 }).save().move(0, 0, .065).sphere(.034, 12).load().build();
  }

  // 顔の板を、ふくろの丸みに沿わせる
  const bend = b => { const p = b.pos; for (let i = 0; i < p.length; i += 3) { const a = p[i] / halfW(FY); p[i + 2] -= PUFF * a * a; } return b; };
  const FZ = halfD(FY) + PUFF + .015;

  Toy.define('paper', {
    r: .6, h: 1.35,
    build() { const f = Face.parts(S); for (const k in f) bend(f[k].mesh); return { body: { mesh: bag(false) }, crush: { mesh: bag(true) }, wheel: { mesh: wheel() }, ...f }; },
    pose(st) {
      const w = st.awake, hit = clamp(st.hit, -1, 1), on = { glow: st.hot * .22 }, press = Math.max(0, hit), puff = Math.max(0, -hit);
      const br = Math.sin(st.t * 1.5 + st.seed), idle = Math.sin(st.t * 2.6 + st.seed) * w;
      const tall = mix(.9 + .025 * br, 1 + .012 * idle, w) * (1 - .3 * press + .1 * puff) * (1 + .07 * st.beat), crush = press > .3;
      const wide = (1 + (1 - w) * (.04 - .012 * br)) * (1 + .1 * press + .05 * puff - .03 * st.beat);
      const lean = .035 * idle + .1 * hit * Math.sin(st.seed * 2.4 + 1) + .07 * Math.sin(st.beat * Math.PI) + .05 * (1 - w);
      // 傾けた分だけ持ち上げて、底の角が床に入らないようにする
      const base = M4.trs(0, Math.abs(Math.sin(lean)) * .5 * wide + .1 * Math.sin(st.beat * Math.PI), 0, 0, .1 * hit, lean), b = M4.mul(base, M4.trs(0, 0, 0, 0, 0, 0, wide, tall / (crush ? LOW : 1), wide));
      const k = crush ? LOW : 1, spin = st.t * (.15 + .75 * w) + hit * 2.2 + st.beat * 2.6;
      const pin = M4.apply(b, [PIN[0], PIN[1] * k, PIN[2] + .02]), fw = M4.trs(0, FY * k, FZ + (crush ? .012 : 0), -.03, 0, 0, crush ? .93 : 1, crush ? .95 : 1, 1);
      return [[crush ? 'crush' : 'body', b, on], ['wheel', M4.mul(M4.trs(...pin, -.1, .1 * hit, lean), M4.trs(0, 0, 0, 0, 0, -spin)), on], ...Face.pose(crush ? { ...st, hit: hit * .4 } : st, M4.mul(b, fw))];
    },
  });
})();
