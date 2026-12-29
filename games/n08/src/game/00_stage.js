/* ===== 舞台づくり：庭・光・時間 ===== */
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { oklch, clamp, lerp, smooth, damp, ease } = PARTS;
const G = { R: PARTS.rng(Date.now() & 0xffffff), tl: new PARTS.Timeline() }; // ゲーム全体の入れ物
const hill = (x, z) => { const s = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }; return .95 * s(-.7, -3.4, z) + .05 * Math.sin(x * 1.3 + z) * s(-.9, -2.2, z) - 1.1 * s(-4.3, -5.4, z); }; // gen_yard.py と同じ式
const CAMS = { home: { p: [.05, 2.62, 5.02], l: [.05, 1.30, -.40], f: 41 }, wide: { p: [.10, 2.75, 7.7], l: [.10, 1.92, -.6], f: 41 }, feast: { p: [.12, 2.72, 5.7], l: [.12, 1.28, -.2], f: 41 } };
const SEASON = [[[.50, .115, 145], [.68, .160, 134], [.82, .165, 118]], [[.62, .110, 12], [.80, .105, 8], [.92, .055, 20]], [[.55, .140, 45], [.74, .160, 62], [.86, .150, 88]], [[.48, .090, 190], [.68, .110, 178], [.86, .100, 160]]]; // 緑 → 桜 → 紅葉 → 青みどり

async function buildStage() {
  const pack = G.pack = await PARTS.Pack.load(document.getElementById('assets').textContent), room = G.room = pack.json('room');
  const st = G.st = new PARTS.Stage({ cams: CAMS, bg: [.86, .05, 225], exposure: .98, sun: { pos: room.sun, color: [.95, .06, 82], box: [-5.2, 5.0, 4.6, -3.4], at: [0, .6, -.5], dist: 1.6 }, envAt: [.3, 1.5, .9] }), s = G.scene = st.scene; G.cam = st.cam;
  const T = (n, o) => pack.texture(n, o), [wood, table, ground, l0, l1, l2, fc, fn, fr, am] = await Promise.all([T('wood', { srgb: true, repeat: true, aniso: 8 }), T('table', { srgb: true, aniso: 8 }), T('ground', { srgb: true, repeat: true, aniso: 8 }), T('lm_day'), T('lm_eve'), T('lm_glow'), T('fruit_c', { srgb: true }), T('fruit_n'), T('fruit_r'), T('animal_m', { aniso: 8 })]); G.am = am;
  for (const l of [l0, l1, l2]) { l.generateMipmaps = false; l.minFilter = THREE.LinearFilter; }
  G.set = new PARTS.BakedSet({ pack, parts: { paint: {}, wood: { map: wood, uvScale: room.wood_uvs, bump: .6 }, table: { map: table, bump: .5 }, ground: { map: ground, uvScale: room.ground_uvs, cast: false } }, layers: [{ map: l0, scale: room.lm.day }, { map: l1, scale: room.lm.eve }, { map: l2, scale: room.lm.glow }], window: { sun: room.sun, pane: [99, 99], off: [49.5, 49.5], bar: -1, soft: .05, leaf: .42 } }); G.set.mats.table.color = oklch(.93, .045, 66); s.add(G.set.group);
  G.out = new PARTS.Outdoor({ w: 23, h: 11, z: -9.5 }); G.out.group.position.set(.6, .55, 0); s.add(G.out.group); for (const o of G.out.group.children) if (o !== G.out.sky) o.visible = false; // 空と遠くの丘だけ使う（扉の外用の芝生と木は、この庭には要らない）
  st.keep = [G.set.group, G.out.group]; const W = [.95, .025, 85]; st.cards([[W, 3.0, 1.6, 1.4, [-1.7, 3.0, 4.6], [0, .9, 0]], [W, 3.0, 1.6, 1.4, [.4, 3.0, 4.6], [0, .9, 0]], [[.93, .04, 235], 2.2, 7, 5, [0, 6.5, 0], [0, 0, 0]], [[.93, .03, 220], 1.6, 3, 2.4, [5, 2.4, 1.6], [0, 1, .3]]]);
  G.time = G.timeT = 0; G.glow = G.glowT = 0; G.envAt = -9; G.fx = new PARTS.Fx({ floor: .01 }); const [x0, x1, z0, z1, ty] = room.table; G.floorAt = (x, z, y = 9) => x > x0 && x < x1 && z > z0 && z < z1 && y > ty - .16 ? ty : hill(x, z); G.fx.ground = (x, z) => G.floorAt(x, z) + .006; s.add(G.fx.group);
  G.fruits = new PARTS.FruitSet({ pack, color: fc, normal: fn, rough: fr, cap: 40 }); s.add(G.fruits.group); G.snd = new PARTS.Sound({ volume: .85, bpm: 112 });
}
/* 時刻 0 朝 → .5 昼 → 1 夕焼け → 1.45 夜 → 2 夜明け */
const DAYC = oklch(.95, .06, 82), EVEC = oklch(.80, .15, 52), LAMPC = oklch(.89, .10, 74), LAMPP = V3(.4, 7.2, 4.4), WHITE = new THREE.Color(1, 1, 1);
function applyTime(dt) {
  const t = G.time, dawn = smooth(1.7, 2, t), e = smooth(.5, 1, t) * (1 - dawn), n = smooth(1.02, 1.42, t) * (1 - dawn), lamp = G.lamp = damp(G.lamp ?? 0, smooth(.66, .95, t) * (1 - dawn), 2.5, dt), S = G.st.sun; G.glow = damp(G.glow, G.glowT, 2, dt);
  G.set.light = [.86 * (1 - .42 * e) * (1 - .86 * n), lamp * (.85 + .45 * n), G.glow * .85]; const nt = smooth(.55, 1, n); S.intensity = 2.35 * (1 - .40 * e) * smooth(.55, 0, n) + (1.25 + .75 * G.glow) * nt * lamp; S.color.copy(DAYC).lerp(EVEC, e); if (nt > 0) S.color.copy(LAMPC); G.sunP ??= S.position.clone(); S.position.copy(nt > 0 ? LAMPP : G.sunP);
  G.set.gobo = nt > 0 ? 0 : .7; G.set.direct = nt > 0 ? .55 : 1; G.set.time = G.tl.time; const fl = 1 - .16 * e - .46 * n + .20 * lamp * n + .15 * G.glow; G.fx.lit.setRGB(fl, fl * (1 - .10 * e - .10 * n), fl * (1 - .22 * e - .20 * n)); G.garland.lit = G.fx.lit; G.out.time = t >= 2 ? 0 : t; PARTS.view.tint.value.setRGB(1 + .02 * e, 1 - .01 * e - .02 * n, 1 - .05 * e + .05 * n); PARTS.view.vig.value = .16 + .16 * n; G.tree.u.uGlow.value = G.glow * .30;
  for (const l of G.lamps) l.material.color.copy(l.userData.c).multiplyScalar(.62 * (1 - .5 * n) + 1.55 * lamp);
  const w = G.set.w.value, sig = Math.round(w.x * 9) + Math.round(lamp * 7) * 20 + Math.round(e * 6) * 400 + Math.round(G.glow * 4) * 6000; if (sig !== G.envSig && G.tl.time - G.envAt > .28) { G.envSig = sig; G.envAt = G.tl.time; G.st.envTint = new THREE.Color(1, 1 - .25 * e, 1 - .45 * e + .30 * n).multiplyScalar(1 - .84 * n + .25 * G.glow); G.st.needEnv = true; }
}
