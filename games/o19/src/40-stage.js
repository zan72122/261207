/* ============================================================
   40-stage  オルゴールの機構と舞台
   針の角度 phi ひとつから、すべての歯車の角度が歯数比で決まる
   太陽36 → 置き物のピニオン12 → 輪1(内60/外72) → 輪2(内96/外108) → 外輪(内132/外154) → 四隅の輪列
   ============================================================ */
const LANE_R = [2, 3.5, 5], STEPS = 24, STEP_A = TAU / STEPS;
const slotAng = s => HPI - s * STEP_A;                 // 段0が奥、時計回り
const slotPos = (lane, step) => [LANE_R[lane] * cos(slotAng(step)), -LANE_R[lane] * sin(slotAng(step))];
/* 噛み合いの位相：外歯どうし／内歯 */
const meshExt = (phi, th1, N1, N2) => phi + PI - (.5 - (phi - th1) * N1 / TAU) * TAU / N2;
const meshInt = (phi, th1, N1, N2) => phi - (phi - th1) * N1 / N2;
const Train = {
  calc(phi) {
    this.sun = phi; const pa = meshExt(0, this.sun, 36, 12); this.r1 = meshInt(0, pa, 12, 60);
    const pb = meshExt(0, this.r1, 72, 12); this.r2 = meshInt(0, pb, 12, 96);
    const pc = meshExt(0, this.r2, 108, 12); this.out = meshInt(0, pc, 12, 132);
  },
  pinion(lane, step) { const a = slotAng(step); return lane === 0 ? meshExt(a, this.sun, 36, 12) : lane === 1 ? meshExt(a, this.r1, 72, 12) : meshExt(a, this.r2, 108, 12); }
};
/* 輪列の歯車：親から噛み合いで角度をもらう */
class Wheel {
  constructor(o) { Object.assign(this, o); if (o.on) { this.x = o.on.x; this.z = o.on.z; } else { const p = o.from, d = (p.N * (p.m || MOD) + o.N * (o.m || MOD)) / 2; this.x = p.x + d * cos(o.phi); this.z = p.z - d * sin(o.phi); } this.y = o.y || 0; }
  ang() { return this.on ? this.on.ang() : meshExt(this.phi, this.from.ang(), this.from.N, this.N); }
}
const RIM = { x: 0, z: 0, N: 154, m: MOD, ang: () => Train.out };
const SHELF = { z: 8.05, y: -.42, dx: 1.245 };
const TIERS = [0, 4, 9, 15, 22, 30];                  // 中央の塔が伸びる節目（置いた数）

const Stage = {
  build(scene) {
    this.scene = scene; const st = this.st = new G();
    /* 床 */
    const fl = new THREE.Mesh(lathe([[1.2, 0], [5.72, 0]], 180).build(), matFloor); fl.receiveShadow = true; scene.add(fl);
    /* 地板 */
    const pl = new THREE.Mesh(new G().add(flat(extr(rrect(40, 34, .5), [], .1, .02))).build(), matPlate); pl.position.y = -.62; pl.receiveShadow = true; scene.add(pl);
    st.add(lathe([[6.98, -.55], [7.02, -.52], [7.02, -.42], [6.98, -.38], [6.86, -.36], [6.82, -.30], [6.80, -.29]], 128).paint(B, MT.BRASS), lathe([[6.80, -.55], [6.80, -.29], [6.77, -.27], [5.45, -.27]], 128).paint(ok(.33, .065, 40), MT.WOOD), lathe([[6.955, -.372], [6.88, -.362]], 128).paint(ok(.55, .15, 10), MT.PAINT));
    /* 歯車たち */
    new Part('sun', merge(gear(36, .13, { spokes: 6, r0: 1.0, r1: 1.30, w: .12 }).move(0, .02, 0), lathe([[1.02, .14], [1.02, .17], [1.07, .17], [1.07, .14]], 72).paint(B, MT.BRASS)), 1);
    const deco = (R, n, w) => { const g = new G(); g.add(lathe([[R - w, .143], [R - w, .150], [R + w, .150], [R + w, .143]], 160).paint(ok(.45, .15, 12), MT.PAINT)); g.add(radial(n, k => k % 2 ? ball(w * .34, 10, 7, w * .22).move(R, .152, 0).paint(B, MT.BRASS) : flat(extr(starPts(w * .72), [], .016, .005)).move(R, .148, 0).paint(B, MT.BRASS))); return g; };
    new Part('ring1', merge(ringGear(60, 72, 0, .125).move(0, .02, 0), deco(2.75, 30, .085)), 1);
    new Part('ring2', merge(ringGear(96, 108, 0, .125).move(0, .02, 0), deco(4.25, 48, .085)), 1);
    const o = merge(ringGear(132, 154, 0, .165, .018).move(0, -.02, 0)); o.add(lathe([[5.66, .143], [5.66, .158], [6.27, .158], [6.27, .143]], 180).paint(ok(.36, .10, 285), MT.PAINT), torus(5.665, .017, 128, 5).move(0, .156, 0).paint(B, MT.BRASS), torus(6.265, .017, 128, 5).move(0, .156, 0).paint(B, MT.BRASS)); o.add(radial(56, k => flat(extr(starPts(k % 2 ? .045 : .075, .42, k % 2 ? 4 : 5), [], .012, .004)).move(k % 2 ? 5.80 : 5.96, .155, 0)).paint(B, MT.BRASS)); new Part('outer', o, 1);
    /* 穴の目印（宝石の鋲） */
    new Part('stud', merge(lathe([[0, 0], [.075, 0], [.078, .012], [.055, .020], [0, .018]], 18).paint(B, MT.BRASS), ball(.040, 12, 8, .026).move(0, .018, 0).paint(WHITE, MT.JEWEL, 1)), 72, { shadow: false });
    new Part('mark', torus(.50, .022, 48, 8).paint(WHITE, MT.GLOW, 1), 80, { shadow: false });
    /* 縁の電球 */
    const post = merge(lathe([[0, .14], [.050, .14], [.050, .165], [.020, .185], [.017, .33], [.040, .35], [.040, .365], [0, .365]], 14).paint(B, MT.BRASS), ball(.066, 12, 9, .074).move(0, .425, 0).paint(ok(.90, .12, 78), MT.GLOW)); new Part('lamp', post, 44, { shadow: true });
    /* こけし人形のお客さん */
    const peg = merge(lathe(curvePts([[.001, .0], [.095, .0], [.108, .02], [.100, .10], [.070, .19], [.048, .235], [.030, .25]], 3), 22, 50).paint(WHITE, MT.PAINT, 1), torus(.092, .010, 22, 6).move(0, .105, 0).paint(WHITE, MT.PAINT, 2), ball(.082, 16, 12, .080).move(0, .305, 0).paint(COL.skin, MT.SKIN)); for (const s of [1, -1]) peg.add(ball(.0115, 8, 6).move(.030 * s, .312, .076).paint(COL.dark, MT.JEWEL), ball(.015, 8, 6, .010, .004).move(.050 * s, .287, .062).paint(COL.blush, MT.SKIN)); new Part('peg', peg, 40);
    new Part('hat0', merge(lathe([[0, .392], [.05, .378], [.082, .335], [.088, .305], [.080, .300], [.074, .33], [0, .36]], 20, 40).paint(ok(.45, .08, 48), MT.PAINT), ball(.036, 10, 8).move(0, .405, -.02).paint(ok(.45, .08, 48), MT.PAINT), ball(.018, 8, 6).move(.03, .395, .035).paint(WHITE, MT.PAINT, 2)), 20);
    new Part('hat1', merge(lathe([[.125, .338], [.125, .348], [.070, .356], [.066, .43], [0, .436]], 22).paint(WHITE, MT.PAINT, 2), torus(.071, .009, 22, 5).move(0, .365, 0).paint(B, MT.BRASS)), 20);
    { const e = new G(); for (const s of [1, -1]) e.add(tube([[.030 * s, .365, -.01], [.045 * s, .44, -.012], [.055 * s, .50, -.02]], t => .020 + .008 * sin(PI * t), 9).paint(ok(.93, .03, 60), MT.SKIN), ball(.028, 8, 6).move(.055 * s, .50, -.02).paint(ok(.93, .03, 60), MT.SKIN)); new Part('hat2', e, 20); }
    { const e = new G(); for (const s of [1, -1]) e.add(ball(.034, 10, 8, .034, .018).move(.060 * s, .372, 0).paint(ok(.55, .09, 52), MT.SKIN)); e.add(lathe([[0, .392], [.05, .380], [.080, .34], [.086, .31], [.074, .33], [0, .36]], 20, 40).paint(ok(.55, .09, 52), MT.SKIN)); new Part('hat3', e, 20); }
    this.tower(); this.corners(st); this.casing(st); this.needle(scene);
    new Part('static', st, 1);
  },
  /* 中央：灯台のようなレンズの頭と、置いた数で伸びていく塔 */
  tower() {
    const rose = ok(.62, .17, 8), t0 = merge(lathe([[0, .15], [.98, .15], [.98, .19], [.90, .22], [.86, .30], [.70, .36], [.66, .44], [.0, .44]], 56).paint(B, MT.BRASS), lathe([[.885, .235], [.855, .300], [.715, .352]], 56).paint(rose, MT.PAINT)); t0.add(radial(16, () => ball(.034, 9, 7).move(.93, .215, 0)).paint(ok(.93, .10, 82), MT.GLOW), radial(8, () => ball(.045, 10, 8, .03).move(.785, .345, 0)).paint(COL.ruby, MT.JEWEL));
    t0.add(lathe([[.52, .44], [.52, .48], [.44, .50], [.40, .52]], 40).paint(B, MT.BRASS), lathe([[.40, .82], [.46, .84], [.52, .86], [.52, .90], [.45, .92], [0, .94]], 40).paint(B, MT.BRASS)); t0.add(radial(8, () => rod([.42, .50, 0], [.42, .84, 0], .020, 8)).paint(B, MT.BRASS), lathe([[0, .52], [.20, .52], [.26, .60], [.28, .67], [.26, .74], [.20, .82], [0, .82]], 26, 60).paint(ok(.96, .08, 88), MT.GLOW)); t0.add(rbox(.16, .30, .16, .03).move(.42, .52, 0).paint(B, MT.BRASS), lathe([[0, 0], [.075, 0], [.095, .03], [.07, .05], [0, .06]], 20).rz(-HPI).move(.50, .67, 0).paint(ok(.97, .07, 90), MT.GLOW)); bakeAO([t0], .7, true); new Part('tw0', t0, 1);
    const t1 = merge(lathe([[0, 0], [.50, 0], [.52, .02], [.48, .05], [0, .05]], 40).paint(COL.ivory, MT.PAINT), lathe([[.0, .36], [.42, .36], [.52, .37], [.53, .39], [.50, .41], [.34, .50], [.20, .55], [0, .56]], 48).paint(COL.ivory, MT.PAINT).paintBy((x, y, z) => { const a = mod(Math.atan2(-z, x) / TAU * 16, 16) | 0; return y > .40 ? [a % 2 ? COL.ivory : rose, MT.PAINT] : [B, MT.BRASS]; })); t1.add(radial(8, () => cyl(.026, .022, .33, 10).move(.40, .04, 0)).paint(COL.ivory, MT.PORC), radial(8, () => ball(.028, 9, 7).move(.505, .365, 0)).paint(ok(.94, .09, 85), MT.GLOW), lathe([[0, .05], [.16, .05], [.14, .36], [0, .36]], 24).paint(COL.teal, MT.PAINT)); for (let k = 0; k < 4; k++) { const a = TAU * k / 4; t1.add(merge(ball(.072, 12, 9, .062).move(0, .15, 0).paint(k % 2 ? COL.pink : COL.sky, MT.PAINT), ball(.044, 10, 8).move(.055, .215, 0).paint(k % 2 ? COL.pink : COL.sky, MT.PAINT), rod([0, .05, 0], [0, .37, 0], .010).paint(B, MT.BRASS)).ry(-HPI).move(.285, .02, 0).ry(a)); } bakeAO([t1], .8, true); new Part('tw1', t1, 1);
    const t2 = merge(lathe([[0, 0], [.31, 0], [.33, .02], [.31, .05], [.28, .06], [.28, .30], [.33, .32], [.33, .35], [.27, .38], [0, .39]], 40).paint(B, MT.BRASS), lathe([[.284, .075], [.284, .285]], 40).paint(ok(.50, .13, 262), MT.PAINT)); t2.add(radial(8, k => k % 2 ? extr(heartPts(.052), [], .018, .006).ry(HPI).move(.283, .18, 0).paint(COL.ruby, MT.JEWEL) : extr(starPts(.062), [], .018, .006).ry(HPI).move(.283, .18, 0).paint(B, MT.BRASS)), radial(12, () => ball(.022, 8, 6).move(.322, .365, 0)).paint(ok(.94, .09, 85), MT.GLOW)); bakeAO([t2], .7, true); new Part('tw2', t2, 1);
    new Part('tw3', lathe(curvePts([[.235, 0], [.265, .09], [.245, .20], [.15, .30], [.05, .345], [.001, .36]], 5), 40, 60).paint(ok(.78, .13, 330), 0), 1, { glass: true }); const t3b = merge(lathe([[0, 0], [.25, 0], [.26, .015], [.23, .03], [0, .03]], 30).paint(B, MT.BRASS), ball(.10, 14, 10, .12).move(0, .15, 0).paint(ok(.93, .11, 75), MT.GLOW), radial(6, () => tube(curvePts([[.255, .02, 0], [.275, .10, 0], [.250, .21, 0], [.15, .315, 0], [.03, .37, 0]], 4), .010, 6)).paint(B, MT.BRASS)); new Part('tw3b', t3b, 1);
    const t4 = new G(); t4.add(radial(4, k => { const g = merge(cyl(.085, .075, .52, 16).paint(COL.ivory, MT.PAINT), lathe([[0, .82], [.03, .74], [.115, .53], [.115, .51], [0, .51]], 18).paint(k % 2 ? COL.teal : rose, MT.TIN), ball(.022, 8, 6).move(0, .84, 0).paint(B, MT.BRASS), rod([0, .82, 0], [0, 1.02, 0], .007, 5).paint(B, MT.BRASS), extr([[0, 0], [.13, .035], [0, .075]], [], .010, .003, { back: true }).move(.005, .93, -.005).paint(k % 2 ? COL.yellow : COL.hotpink, MT.PAINT)); for (const h of [.2, .36]) g.add(ball(.022, 8, 6, .032, .012).move(.0, h, .078).paint(ok(.93, .11, 80), MT.GLOW)); return g.move(.60, 0, 0).ry(PI / 4); })); bakeAO([t4], .7, true); new Part('tw4', t4, 1);
    const t5 = merge(extr(starPts(.20), [], .06, .022, { back: true }).move(0, .24, -.03).paint(ok(.90, .14, 85), MT.BRASS), rod([0, -.05, 0], [0, .12, 0], .016).paint(B, MT.BRASS)); for (const s of [1, -1]) t5.add(extr(starPts(.09), [], .02, .008).scale(1, 1, s).move(0, .24, .030 * s).paint(ok(.95, .11, 88), MT.GLOW)); new Part('tw5', t5, 1);
  },
  /* 四隅の輪列 */
  corners(st) {
    const deg = d => d * PI / 180, jewel = (x, z, y, r = .10) => st.add(lathe([[0, y], [r * 1.7, y], [r * 1.7, y + .03], [r * 1.25, y + .045], [0, y + .045]], 24).paint(B, MT.BRASS).move(x, 0, z), ball(r, 14, 9, r * .55).move(x, y + .04, z).paint(COL.ruby, MT.JEWEL));
    const screw = (x, z, y, a = .4) => st.add(merge(lathe([[0, 0], [.085, 0], [.085, .035], [.065, .05], [0, .05]], 20).paint(COL.blued, MT.STEEL), rbox(.13, .008, .020, .002, 1).move(0, .046, 0).paint(COL.dark, MT.PAINT)).ry(a).move(x, y, z));
    this.wheels = []; const W = (name, o, g, tint) => { const w = new Wheel(o); w.name = name; w.tint = tint || WHITE; new Part(name, g, 1); this.wheels.push(w); return w; };
    /* 右手前：香箱（ぜんまい）とつまみ */
    const kb = this.keyW = W('gBarrel', { from: RIM, N: 38, phi: deg(-45), y: -.02 }, merge(gear(38, .16, { bev: .018 }), lathe([[0, .15], [1.36, .15], [1.36, .34], [1.31, .38], [.0, .38]], 64).paint(B, MT.BRASS), radial(12, k => flat(extr(petalPts(.40, .13), [], .016, .006)).move(.82, .378, 0).paint(k % 2 ? ok(.58, .17, 8) : ok(.55, .10, 200), MT.PAINT)), torus(1.23, .022, 64, 6).move(0, .385, 0).paint(B, MT.BRASS), radial(24, () => ball(.036, 8, 6).move(1.335, .37, 0)).paint(B, MT.BRASS)));
    new Part('keyRatchet', merge(flat(extr((() => { const o = []; for (let k = 0; k < 18; k++) { const a = TAU * k / 18; o.push([.52 * cos(a), .52 * sin(a)], [.43 * cos(a + .02), .43 * sin(a + .02)]); } return o; })(), [], .07, .012)).move(0, .40, 0).paint(COL.steel, MT.STEEL), lathe([[0, .46], [.24, .46], [.24, .52], [.16, .56], [.13, .66], [0, .66]], 26).paint(B, MT.BRASS)), 1);
    const kk = keyShape(2.55).paint(COL.hotpink, MT.PAINT); for (const s of [1, -1]) kk.add(torus(.195, .030, 26, 8).rx(HPI).scale(1.12, .92, 1).move(s * .459, .51, .085).paint(B, MT.BRASS), torus(.195, .030, 26, 8).rx(HPI).scale(1.12, .92, 1).move(s * .459, .51, -.085).paint(B, MT.BRASS)); kk.add(lathe([[0, -.10], [.17, -.10], [.17, -.02], [.12, .03], [0, .03]], 24).paint(B, MT.BRASS)); for (const s of [1, -1]) kk.add(extr(heartPts(.085), [], .03, .010).scale(1, 1, s).move(0, .36, s * .10).paint(COL.ruby, MT.JEWEL)); kk.scale(1.12); bakeAO([kk], .5, false); new Part('key', kk, 1);
    /* 左手前：増速輪列と調速機（風切り羽根） */
    const mm = 1 / 15, g1 = W('gA', { from: RIM, N: 33, phi: deg(224), y: -.02 }, merge(gear(33, .13, { spokes: 5, curve: .35 }), cyl(.16, .14, .34, 20, .02).move(0, 0, 0).paint(B, MT.BRASS))); const g1b = W('gAb', { on: g1, N: 36, m: mm, y: .20 }, gear(36, .09, { m: mm, drill: [6, .68, .20], col: ok(.52, .10, 38), bore: .13 }));
    const g2 = W('gB', { from: g1b, N: 12, phi: deg(128), m: mm, y: .20 }, merge(gear(12, .12, { m: mm, col: COL.steel, mat: MT.STEEL }), cyl(.07, .07, .30, 14).move(0, -.25, 0).paint(COL.steel, MT.STEEL))); const g2b = W('gBb', { on: g2, N: 34, m: mm, y: .02 }, gear(34, .08, { m: mm, spokes: 5, r0: .24, r1: .88, w: .10 }));
    const g3 = W('gC', { from: g2b, N: 12, phi: deg(97), m: mm, y: .02 }, merge(gear(12, .10, { m: mm, col: COL.steel, mat: MT.STEEL }), cyl(.055, .05, .62, 14).paint(COL.steel, MT.STEEL)));
    { const f = new G(); f.add(cyl(.10, .085, .10, 16, .012).paint(B, MT.BRASS), ball(.075, 14, 9, .05).move(0, .115, 0).paint(COL.ruby, MT.JEWEL)); f.add(radial(4, k => extr(curvePts([[.06, -.02], [.34, -.13], [.62, -.12], [.68, .03], [.55, .12], [.24, .09]], 4, true), [], .022, .008, { back: true }).rx(-HPI + .75).move(0, .06, 0).paint(k % 2 ? COL.pink : COL.mint, MT.PAINT))); new Part('fan', f, 1); } this.fanW = g3;
    /* 左奥：傘歯車と、置いた物がピンになるシリンダー、櫛歯 */
    const ci = W('gI', { from: RIM, N: 27, phi: deg(127), y: -.02 }, merge(gear(27, .13, { spokes: 4, r0: .42, r1: .84, w: .15 }))); const y0 = .13, mb = .032, r20 = 20 * mb / 2, r42 = 42 * mb / 2; new Part('bev1', merge(gear(20, .15, { m: mb, top: .83, col: COL.steel, mat: MT.STEEL }), cyl(.09, .07, .26, 14, .01).paint(COL.steel, MT.STEEL)), 1);
    this.cyl = { x: ci.x, z: ci.z, y: y0 + r42, w: ci, r: .44, x0: ci.x - 1.02, len: 2.30 }; const C = this.cyl;
    new Part('bev2', merge(gear(42, .13, { m: mb, top: .74, spokes: 5, r0: .17, r1: .50, w: .10 }).rz(-HPI).move(-r20, 0, 0), lathe([[0, 0], [C.r - .03, 0], [C.r, .02], [C.r, C.len - .02], [C.r - .03, C.len], [0, C.len]], 56).rz(HPI).move(-1.02, 0, 0).paint(ok(.83, .10, 80), MT.BRASS), torus(C.r + .004, .018, 48, 6).rz(HPI).move(-1.06, 0, 0).paint(COL.steel, MT.STEEL), torus(C.r + .004, .018, 48, 6).rz(HPI).move(-1.02 - C.len + .04, 0, 0).paint(COL.steel, MT.STEEL), rod([-.2, 0, 0], [-1.02 - C.len - .3, 0, 0], .065, 14).paint(COL.steel, MT.STEEL)), 1);
    new Part('pin', merge(cyl(.026, .020, .075, 8).paint(WHITE, MT.JEWEL, 1)), 60, { shadow: false });
    for (const x of [C.x0 + .20, C.x0 - C.len - .16]) st.add(extr([[-.24, 0], [.24, 0], [.15, .60], [.13, C.y + .55], [-.13, C.y + .55], [-.15, .60]], [], .10, .015, { back: true }).ry(HPI).move(x - .05, -.52, C.z).paint(B, MT.BRASS), ball(.09, 12, 9).move(x, C.y, C.z + .0).paint(COL.ruby, MT.JEWEL), ball(.10, 12, 9).move(x, C.y + .10, C.z).paint(B, MT.BRASS));
    this.combN = 18; const cz = C.z + C.r + .055; const cb = merge(rbox(C.len - .06, .11, .42, .018).move(C.x0 - C.len / 2, C.y - .05, cz + 1.02).paint(COL.steel, MT.STEEL), rbox(C.len + .1, C.y + .46, .34, .03).move(C.x0 - C.len / 2, -.52, cz + 1.06).paint(COL.brassD, MT.BRASS)); { const cx = C.x0 - C.len / 2, zz = cz + 1.235, h = C.y + .46; cb.add(extr(rrect(C.len - .16, h - .20, .10), [], .02, .008).move(cx, -.52 + h / 2, zz - .004).paint(ok(.44, .14, 12), MT.PAINT)); for (let k = -2; k <= 2; k++) cb.add(k % 2 ? extr(heartPts(.12), [], .03, .010).move(cx + k * .42, -.52 + h / 2, zz + .01).paint(COL.pink, MT.PAINT) : extr(starPts(.17), [], .03, .010).move(cx + k * .42, -.52 + h / 2, zz + .01).paint(COL.yellow, MT.PAINT)); for (let k = 0; k < 13; k++) cb.add(ball(.028, 8, 6).move(cx + (k - 6) * .165, -.52 + .07, zz + .01).paint(B, MT.BRASS), ball(.028, 8, 6).move(cx + (k - 6) * .165, -.52 + h - .07, zz + .01).paint(B, MT.BRASS)); }; st.add(cb); for (const k of [-.85, 0, .85]) screw(C.x0 - C.len / 2 + k, cz + 1.02, C.y + .06, k * 2 + .5);
    const tooth = rbox((C.len - .16) / 18 * .80, .035, .80, .006, 1).move(0, 0, -.40).warp((x, y, z) => [x * (1 + z * .25), y * (1 + z * .3), z]); tooth.paint(COL.steel, MT.STEEL); new Part('tooth', tooth, 18, { shadow: true }); this.comb = Array.from({ length: 18 }, () => ({ v: 0, y: 0 })); this.combZ = cz + .83;
    /* 右奥：空の天文盤（昼と夜） */
    const sk = this.skyW = W('gSky', { from: RIM, N: 48, phi: deg(42), y: -.02 }, merge(gear(48, .14, {}))); const sd = merge(lathe([[0, .16], [1.80, .16], [1.80, .22], [1.74, .245], [0, .245]], 72).paint(COL.navy, MT.PAINT), torus(1.77, .035, 72, 8).move(0, .235, 0).paint(B, MT.BRASS));
    { const seg = (a0, a1, c) => { const o = []; for (let k = 0; k <= 16; k++) { const a = lerp(a0, a1, k / 16); o.push([1.70 * cos(a), 1.70 * sin(a)]); } for (let k = 16; k >= 0; k--) { const a = lerp(a0, a1, k / 16); o.push([.34 * cos(a), .34 * sin(a)]); } return flat(extr(o, [], .012, .004)).move(0, .240, 0).paint(c, MT.PAINT); }; const cs = [ok(.80, .09, 225), ok(.72, .15, 35), ok(.33, .11, 275), ok(.80, .11, 350)]; cs.forEach((c, k) => sd.add(seg(HPI - PI / 4 - k * HPI + .012, HPI + PI / 4 - k * HPI - .012, c)));
      const at = (k, r = 1.12) => { const a = HPI - k * HPI; return [r * cos(a), -r * sin(a)]; }; { const [x, z] = at(0); const s = merge(ball(.24, 18, 12, .10).paint(ok(.90, .15, 88), MT.BRASS)); s.add(radial(12, k => flat(extr([[.27, -.045], [k % 2 ? .40 : .46, 0], [.27, .045]], [], .035, .010))).paint(ok(.88, .15, 85), MT.BRASS)); sd.add(s.move(x, .26, z)); }
      { const [x, z] = at(2); const o = []; for (let k = 0; k <= 18; k++) { const a = lerp(-1.9, 1.9, k / 18) + PI; o.push([.32 * cos(a), .32 * sin(a)]); } for (let k = 0; k <= 14; k++) { const a = lerp(1.60, -1.60, k / 14) + PI; o.push([.13 + .27 * cos(a), .27 * sin(a)]); } sd.add(flat(extr(o, [], .06, .018)).ry(PI + .4).move(x, .25, z).paint(ok(.94, .05, 90), MT.STEEL)); for (const [u, v, s] of [[.42, -.30, .10], [-.40, .18, .07], [.30, .30, .08], [-.28, -.36, .06], [.62, .05, .06]]) sd.add(flat(extr(starPts(s), [], .03, .008)).move(x + u, .25, z + v).paint(ok(.92, .1, 90), MT.BRASS)); }
      { const [x, z] = at(1); const o = []; for (let k = 0; k <= 16; k++) { const a = PI * k / 16; o.push([.26 * cos(a), .26 * sin(a)]); } sd.add(flat(extr(o, [], .06, .015)).ry(-HPI).move(x, .25, z).paint(ok(.76, .18, 40), MT.BRASS)); for (let k = 0; k < 3; k++) sd.add(rbox(.05, .03, .44 - k * .12, .01, 1).move(x - .09 - k * .10, .25, z).paint(ok(.90, .1, 80), MT.BRASS)); }
      { const [x, z] = at(3); for (const [u, v, r] of [[0, 0, .17], [.05, -.20, .13], [.05, .20, .14], [-.10, .08, .13]]) sd.add(ball(r, 14, 9, .07).move(x + u, .27, z + v).paint(ok(.96, .03, 20), MT.PORC)); }
      sd.add(lathe([[0, .24], [.34, .24], [.33, .29], [.20, .33], [.10, .36], [0, .38]], 32).paint(B, MT.BRASS), ball(.10, 12, 9).move(0, .39, 0).paint(COL.ruby, MT.JEWEL)); } new Part('dial', sd, 1);
    st.add(merge(extr([[-.16, 0], [.16, 0], [0, -.34]], [], .05, .015).rx(-HPI).move(0, .30, -1.98).paint(COL.ruby, MT.JEWEL)).move(sk.x, 0, sk.z));
    /* 受け（ブリッジ）・ルビーの軸受・青焼きのねじ */
    const bridge = (a, b, w, y) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), o = []; for (let k = 0; k <= 14; k++) { const t = -HPI + PI * k / 14; o.push([L / 2 + w * cos(t), w * sin(t)]); } for (let k = 0; k <= 14; k++) { const t = HPI + PI * k / 14; o.push([-L / 2 + w * cos(t), w * sin(t)]); } st.add(flat(extr(o, [], .06, .018)).ry(-Math.atan2(dz, dx)).move((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2).paint(ok(.66, .08, 60), MT.BRASS)); };
    bridge([g2.x, g2.z], [g2.x - .95, g2.z + .85], .20, .34); jewel(g2.x, g2.z, .395, .075); screw(g2.x - .86, g2.z + .77, .395); jewel(g1.x, g1.z, .325, .09); jewel(ci.x, ci.z, .37, .055);
    this.jw = [g1, g2, ci]; for (const [x, z] of [[-8.2, 3.2], [8.25, 3.0], [-8.3, -3.4], [8.3, -2.6], [-3.4, -7.35], [3.3, -7.35], [0, -7.45], [-8.35, -.2], [8.35, .2]]) { screw(x, z, -.52, x * 2 + z); }
    /* 唐草の象嵌 */
    for (const s of [1, -1]) for (const [zz, dir] of [[-1.6, 1], [1.5, -1]]) { const sp = []; for (let k = 0; k < 40; k++) { const t = k / 39, a = t * TAU * 1.35, r = .52 * (1 - t * .82); sp.push([s * (7.72 + r * cos(a) - .1), -.515, zz + dir * r * sin(a)]); } st.add(tube(sp, t => .032 - t * .014, 6).paint(B, MT.BRASS), ball(.10, 12, 8, .05).move(s * 7.62, -.51, zz).paint(s > 0 ? COL.pink : COL.mint, MT.JEWEL)); }
  },
  /* 木の箱と、手前の宝石箱のような棚 */
  casing(st) {
    const zf = SHELF.z, w = 9.3; st.add(rbox(24, .75, 1.2, .10, 4).move(0, -.62, -8.75).paint(COL.mahog, MT.WOOD), rbox(24, .06, .10, .02).move(0, .10, -8.35).paint(B, MT.BRASS)); for (const s of [1, -1]) st.add(rbox(1.4, .75, 24, .10, 4).move(s * 9.75, -.62, 0).paint(COL.mahog, MT.WOOD), rbox(.10, .06, 24, .02).move(s * 9.28, .10, 0).paint(B, MT.BRASS));
    st.add(rbox(20, .50, .30, .07, 4).move(0, -.62, zf - 1.02).paint(COL.mahog, MT.WOOD), rbox(20, .035, .07, .012).move(0, -.13, zf - 1.02).paint(B, MT.BRASS), rbox(20, .62, 1.6, .12, 4).move(0, -.62, zf + 1.62).paint(COL.mahog, MT.WOOD), rbox(20, .035, .07, .012).move(0, -.01, zf + .95).paint(B, MT.BRASS));
    const v = new THREE.Mesh(new G().add(rbox(20, .1, 1.9, .02).move(0, -.60, zf)).build(), matVelvet); v.receiveShadow = true; this.scene.add(v);
    new Part('pad', merge(lathe([[0, 0], [.56, 0], [.585, .02], [.585, .055], [.54, .075], [.50, .062], [0, .062]], 44).paint(B, MT.BRASS), lathe([[0, .064], [.495, .064]], 40).paint(WHITE, MT.PAINT, 1), torus(.45, .008, 40, 5).move(0, .066, 0).paint(B, MT.BRASS)), 12);
  },
  /* 光の針 */
  needle(scene) {
    const g = new THREE.BufferGeometry(), P = [], uv = [], I = []; const n = 24; for (let i = 0; i <= n; i++) for (let j = 0; j <= 1; j++) { P.push(lerp(.55, 5.95, i / n), .03 + j * 1.0, 0); uv.push(i / n, j); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 3, a, a + 3, a + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uNC: U.uNC, uNI: U.uNI, uT: U.uT }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform vec3 uNC; uniform float uNI,uT; void main(){ float v=pow(1.-u.y,2.4); float s=.75+.25*sin(u.x*40.-uT*9.)*sin(u.x*17.+uT*4.); float e=smoothstep(0.,.05,u.x)*smoothstep(1.,.9,u.x); gl_FragColor=vec4(uNC*v*s*e*uNI*.55,1.); }' });
    this.beam = new THREE.Mesh(g, m); this.beam.renderOrder = 7; this.beam.frustumCulled = false; scene.add(this.beam);
    new Part('comet', merge(extr(starPts(.21), [], .07, .024, { back: true }).move(0, 0, -.035).rx(-1.0).ry(HPI).paint(ok(.90, .14, 85), MT.BRASS), extr(starPts(.12), [], .02, .006).move(0, 0, .036).rx(-1.0).ry(HPI).paint(ok(.97, .09, 90), MT.GLOW), lathe([[0, -.20], [.08, -.20], [.05, -.15], [.02, -.10], [0, -.05]], 14).paint(B, MT.BRASS)), 1);
    /* 床の光だまり（鳴った物の足元が光る） */
    const pg = new G(); pg.v(-1, 0, -1, 0, 1, 0); pg.v(1, 0, -1, 0, 1, 0); pg.v(1, 0, 1, 0, 1, 0); pg.v(-1, 0, 1, 0, 1, 0); pg.quad(0, 3, 2, 1);
    const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 iC1; attribute vec4 iFx; varying vec3 c; varying vec4 f; varying vec2 p; void main(){ c=iC1; f=iFx; p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 c; varying vec4 f; varying vec2 p; void main(){ float r=length(p); float s=max(0.,1.-r); float ring=f.y>.5?exp(-pow((r-f.z)*16.,2.))*1.2:0.; gl_FragColor=vec4(c*(s*s*.9*step(f.y,.5)+ring)*f.x,1.); }' });
    new Part('pool', pg, 190, { mat: gm, shadow: false }); Parts.pool.mesh.receiveShadow = false; Parts.pool.mesh.renderOrder = 3;
    /* 接地の陰 */
    const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, vertexShader: 'attribute vec4 iFx; varying vec2 p; varying float a; void main(){ p=position.xz; a=iFx.x; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 p; varying float a; void main(){ float r=length(p); float k=smoothstep(1.,.45,r)*a; gl_FragColor=vec4(mix(vec3(1.),vec3(.30,.22,.38),k),1.); }' });
    const pg2 = new G(); pg2.v(-1, 0, -1, 0, 1, 0); pg2.v(1, 0, -1, 0, 1, 0); pg2.v(1, 0, 1, 0, 1, 0); pg2.v(-1, 0, 1, 0, 1, 0); pg2.quad(0, 3, 2, 1); new Part('shade', pg2, 90, { mat: sm, shadow: false }); Parts.shade.mesh.receiveShadow = false; Parts.shade.mesh.renderOrder = 1;
  },
  /* 毎フレーム：歯車を噛み合いどおりに回す */
  draw(x, S2) {
    const W1 = WHITE, one = (n, glow = 0) => Parts[n].put(x.m, W1, W1, glow); x.id(); one('static', .6);
    for (const [n, a] of [['sun', Train.sun], ['ring1', Train.r1], ['ring2', Train.r2], ['outer', Train.out]]) { x.id().ry(a); one(n); }
    x.id().ry(Train.sun); one('tw0', S2.hub); let y = .93; const t = S2.tier;
    const el = (k) => { const q = t[k]; return q <= .001 ? 0 : q; };
    if (el(1)) { x.id().t(0, y - .5 * (1 - t[1]), 0).ry(-Train.sun * .4).s(max(.02, t[1])); one('tw1', S2.hub); y += .55 * t[1]; }
    if (el(2)) { x.id().t(0, y - .4 * (1 - t[2]), 0).ry(Train.sun * .5).s(max(.02, t[2])); one('tw2', S2.hub); y += .38 * t[2]; }
    if (el(3)) { x.id().t(0, y - .3 * (1 - t[3]), 0).ry(-Train.sun * .4).s(max(.02, t[3])); one('tw3b', S2.hub); Parts.tw3.put(x.m, W1, W1, S2.hub * .5); y += .36 * t[3]; }
    if (el(4)) { x.id().t(0, .30 - .7 * (1 - t[4]), 0).ry(Train.sun).s(max(.02, t[4])); one('tw4', S2.hub); }
    if (el(5)) { x.id().t(0, y - .2 * (1 - t[5]), 0).ry(Train.sun * 1.3).s(max(.02, t[5])); one('tw5', S2.hub + S2.beat); }
    for (const w of this.wheels) { x.id().t(w.x, w.y, w.z).ry(w.ang()); one(w.name); }
    const k = this.keyW; x.id().t(k.x, k.y, k.z).ry(S2.key); one('keyRatchet'); x.t(0, .72 + S2.keyHop, 0).s(1 + S2.keyHop * .3); one('key', 0);
    const f = this.fanW; x.id().t(f.x, .60, f.z).ry(f.ang()); one('fan');
    const C = this.cyl, ta = C.w.ang(); x.id().t(C.x, .13, C.z).ry(ta); one('bev1');
    const th = this.cylAng(ta); x.id().t(C.x, C.y, C.z).rx(th); one('bev2');
    for (const p of S2.pins) { x.id().t(C.x, C.y, C.z).rx(th).t(C.x0 - C.x - .08 - (p.tooth + .5) * (C.len - .16) / 18, 0, 0).rx(HPI + p.a).t(0, C.r - .01, 0); Parts.pin.put(x.m, p.c, W1, p.g); }
    for (let i = 0; i < 18; i++) { const q = this.comb[i]; x.id().t(C.x0 - .08 - (i + .5) * (C.len - .16) / 18, C.y - .02, this.combZ).rx(q.y).s(1, 1, 1 - i * .012); one('tooth'); }
    const d = this.skyW; x.id().t(d.x, d.y, d.z).ry(S2.skyA); one('dial');
    x.id().ry(U.uNd.value).t(5.95, .74 + .03 * sin(S2.T * 5), 0); one('comet', .9 + S2.beat);
    this.beam.rotation.y = U.uNd.value;
  },
  cylAng(ta) { // 傘歯車：駆動20枚 → 従動42枚。接点は駆動側の−X方向／従動側の真下
    return -(ta * 20 / 42) + .08; },
  /* 針が段 s にある瞬間に、櫛歯の先（＋Z側の水平）へ来るピンの角度 */
  pinAng(step) { const save = [Train.sun, Train.r1, Train.r2, Train.out]; Train.calc(slotAng(step)); const th = this.cylAng(this.cyl.w.ang());[Train.sun, Train.r1, Train.r2, Train.out] = save; return -th; },
  comber(dt) { for (const q of this.comb) { const n = 3; for (let i = 0; i < n; i++) { q.v += (-q.y * 2600 - q.v * 7) * dt / n; q.y = clamp(q.y + q.v * dt / n, -.2, .2); } } }
};
function petalPts(L, W, n = 12) { const o = []; for (let k = 0; k <= n; k++) { const t = k / n; o.push([L * (t - .5), -W * sin(PI * t) * .9]); } for (let k = n - 1; k > 0; k--) { const t = k / n; o.push([L * (t - .5), W * sin(PI * t) * .9]); } return o; }
