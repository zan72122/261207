/* 全部のおもちゃで共通の顔。眠っている時は閉じた目、起きると開いた目。
 * 使い方は API.md。Face.parts() が返す部品を、pose() の Face.pose() で動かす。 */
var Toy = { all: {}, define(id, def) { this.all[id] = { id, ...def }; } };
var Face = {
  /** s＝顔の大きさ（目と目の間の半分が s*0.42）。部品は +Z を向き、原点が顔の中心 */
  parts(s = .5, { cheek = '#f58f8f', ink = '#2c2430' } = {}) {
    const open = Mesh(), shut = Mesh(), smile = Mesh(), sleepy = Mesh(), e = s * .42;
    for (const k of [-1, 1]) {
      open.mat({ color: ink, rough: .12 }).save().move(k * e, 0, 0).scale(.82, 1.12, .45).sphere(s * .15, 20).load();
      open.mat({ color: '#ffffff', rough: .3, emit: .35 }).save().move(k * e + s * .045, s * .06, s * .058).sphere(s * .042, 10).load();
      shut.mat({ color: ink, rough: .5 }).save().move(k * e, s * .03, 0).turn('z', Math.PI).torus(s * .13, s * .024, Math.PI, 14, 6).load();
      for (const b of [smile, sleepy]) b.mat({ color: cheek, rough: .9 }).save().move(k * s * .72, -s * .2, -s * .015).scale(1, .72, .3).sphere(s * .115, 16).load();
    }
    smile.mat({ color: ink, rough: .5 }).save().move(0, -s * .12, 0).turn('z', Math.PI).torus(s * .15, s * .026, Math.PI, 16, 6).load();
    sleepy.mat({ color: ink, rough: .5 }).save().move(0, -s * .2, 0).scale(1, .8, .5).sphere(s * .045, 10).load();
    return { eyesOpen: { mesh: open.build() }, eyesShut: { mesh: shut.build() }, smile: { mesh: smile.build() }, sleepy: { mesh: sleepy.build() } };
  },
  /** 顔の部品の置き方。base＝顔の中心と向きの行列。st は pose() に来る状態 */
  pose(st, base) {
    const w = st.awake, blink = Math.max(.08, 1 - st.blink), out = [];
    if (w > .5) out.push(['eyesOpen', M4.mul(base, M4.trs(0, 0, 0, 0, 0, 0, 1, blink * Math.min(1, (w - .5) * 2 + .2), 1))], ['smile', M4.mul(base, M4.trs(0, 0, 0, 0, 0, 0, 1 + .25 * Math.max(0, st.hit), 1 + .5 * Math.max(0, st.hit), 1))]);
    else out.push(['eyesShut', base], ['sleepy', M4.mul(base, M4.trs(0, 0, 0, 0, 0, 0, 1 + .15 * Math.sin(st.t * 1.7)))]);
    return out;
  },
};
