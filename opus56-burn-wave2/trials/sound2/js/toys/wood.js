/* 木：引っぱって遊ぶ、つみきの犬。台車の前に音板が3枚あり、バチがそれを「こつん」とたたく。
 * 体は本当は曲がらないので、のびちぢみさせず、傾き・小さなはね・耳のゆれだけで動きを見せる。 */
(() => {
  const HONEY = { color: '#e0aa6e', rough: .42, pat: 1 }, PALE = { color: '#f6dfb4', rough: .5, pat: 1 }, BARK = { color: '#8f5230', rough: .36, pat: 1 }, CORD = { color: '#f4efe4', rough: .9 };
  const FACE = .43, HEAD = [0, .66, -.06], EAR = [.47, .53, .04], ARM = [.36, .47, .06], HALF = .47;
  /** 点の並びを、なめらかな曲線にする */
  const curve = (p, n) => { const o = []; for (let i = 0; i < p.length - 1; i++) for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]]; o.push(b.map((v, j) => v + .5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j]))))); } return o; };
  Toy.define('wood', {
    r: .62, h: 1.3,
    build() {
      const body = Mesh(), head = Mesh(), ear = Mesh(), bat = Mesh();
      for (const x of [-1, 1]) for (const z of [-.33, .33]) body.save().move(x * .41, .17, z).turn('z', -x * Math.PI / 2)
        .mat(BARK).lathe([[.05, -.05], [.14, -.05], [.17, -.025], [.17, .025], [.14, .05], [.115, .05]], 18)
        .mat(PALE).lathe([[.115, .05], [.1, .066], [.045, .07], [0, .09]], 18).load();
      body.mat(HONEY).save().move(0, .235, .02).box(.72, .11, 1.12, .045, 1).load();
      body.save().move(0, .53, -.24).box(.58, .52, .54, .15, 2).load();
      [[.70, .24], [.62, .375], [.54, .51]].forEach(([w, z]) => { body.mat(PALE).save().move(0, .328, z).box(w, .06, .108, .022, 1).load(); for (const k of [-1, 1]) body.mat(BARK).save().move(k * (w / 2 - .075), .358, z).scale(1, .5, 1).sphere(.022, 6).load(); });
      body.mat(BARK).save().move(0, .72, -.46).turn('x', -.45).lathe([[.035, 0], [.035, .13], [.075, .17], [.085, .22], [.06, .275], [0, .295]], 12).load();
      body.mat(CORD).tube(curve([[0, .235, .57], [-.03, .13, .67], [-.16, .02, .69], [-.32, .06, .65]], 3), .017, 5);
      body.mat(BARK).save().move(-.38, .085, .63).sphere(.085, 12).load();
      // 頭は首の付け根が原点。正面は平らなので、顔をそのまま貼れる
      head.mat(HONEY).save().move(0, .3, .04).box(.82, .66, .6, .13, 3).load();
      // 白木の帯をはめこむ。細い管を横にだけ引きのばしたもの。角の刻みは箱と同じ数にして、箱へ沈まないようにする
      const band = [[.2, .341]]; for (const [y, z, a] of [[.5, .21, 0], [.5, -.13, 1]]) for (let i = 0; i <= 6; i++) { const q = (a + i / 6) * Math.PI / 2; band.push([y + Math.sin(q) * .131, z + Math.cos(q) * .131]); } band.push([.1, -.261]);
      head.mat(PALE).save().scale(20, 1, 1).tube(band.map(([y, z]) => [0, y, z]), .0042, 6).load();
      head.save().move(0, .19, .325).turn('x', Math.PI / 2).scale(1.3, 1, 1).lathe([[.135, 0], [.135, .014], [.125, .022], [0, .022]], 22).load();
      head.mat(BARK).save().move(0, .275, .35).scale(1.35, 1, .75).sphere(.042, 10).load();
      // 耳は上の軸で留めた、しずく形の板。平たくするため、丸い玉の厚みの山だけをつぶす
      ear.mat(BARK).sphere(1, 16).warp(([x, y, z]) => [x * .145 * (1 - y * .32), y * .26 - .19, Math.sign(z) * Math.abs(z) ** .5 * .048]).mat(PALE).save().scale(1, 1, 1.35).sphere(.05, 8).load();
      bat.mat(PALE).save().turn('x', Math.PI / 2).lathe([[0, -.05], [.022, -.05], [.022, .3]], 8).load().mat(BARK).save().move(0, 0, .32).sphere(.075, 12).load();
      // ほおが角の丸みで宙にうかないよう、頭の角に沿って奥へ曲げる
      const face = Face.parts(FACE); for (const k in face) { const p = face[k].mesh.pos; for (let i = 0; i < p.length; i += 3) { const d = Math.min(.12, Math.max(0, Math.abs(p[i]) - .28)); p[i + 2] -= .13 - Math.sqrt(.0169 - d * d); } }
      return { body: { mesh: body.build() }, head: { mesh: head.build() }, ear: { mesh: ear.build() }, bat: { mesh: bat.build() }, ...face };
    },
    pose(st) {
      const { t, hit, awake: w, beat } = st, S = Math.sin, o = { glow: st.hot * .42 + beat * .08 }, down = Math.max(0, hit, beat), up = Math.max(0, -hit);
      const tilt = hit * .15 + S(t * 2.1) * .012 * w, breath = S(t * 1.7) * (1 - w);
      // 傾いた分だけ持ち上げて、低い側の車輪を床にのせる。はね返りの時だけ宙にうく
      const b = M4.trs(0, Math.abs(S(tilt)) * HALF + up * .28 + S(beat * Math.PI) * .07, 0, 0, 0, tilt);
      const h = M4.mul(b, M4.trs(HEAD[0], HEAD[1] - (1 - w) * .05 + breath * .012, HEAD[2] + (1 - w) * .05, -.1 * w + (1 - w) * .17 + breath * .02 + down * .1 - up * .14, 0, hit * .1 + S(t * 1.3) * .035 * w + (1 - w) * .06));
      const flap = up * .8 + down * .35 + S(t * 2.1 + 1) * .03 * w + .14 * w + .04;
      const ear = k => ['ear', M4.mul(h, M4.trs(k * EAR[0], EAR[1], EAR[2], 0, k * .75, k * flap)), o];
      const bat = M4.mul(b, M4.trs(ARM[0], ARM[1], ARM[2], -.75 * w * (1 - down) - up * .3 + .33, -.42));
      return [['body', b, o], ['head', h, o], ear(-1), ear(1), ['bat', bat, o], ...Face.pose(st, M4.mul(h, M4.trs(0, .3, .345)))];
    },
  });
})();
