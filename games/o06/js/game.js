'use strict';
// しずかな ゆきの よる — 遊びの中身。描画に依存しない（検証では描画なしで早回しできる）。
Object.assign(QUIET, {
  kindleGap: 1.45,   // 明かりは一つずつ灯る（連打しても、順番に）
  majorGap: 0.9,     // 大きな変化どうしの最短間隔（秒）
  lull: 1.7,         // 影の気配は、大きめの音からこれだけ間をおいて（秒）
  lullMax: 1.2,      // ただし、待つのはここまで
  microAfter: 3.4,   // これだけ何も起きなければ、小さな変化を一つ
  maxWalk: 1.3,      // 動物の最高速度（m/s）
  maxGlide: 2.0,     // すべる・飛ぶときの最高速度（m/s）
  capTime: 55,       // 休む動物に雪がつもりきるまで（秒）
});
const MAXL = 28, LR = 5.6;                // 明かりの最大数と届く半径
const LAMP_S = 1.22;
const AZ = Math.PI / 180;

const Game = (() => {
  const S = {
    t: 0, phase: 'play', phaseT: 0, seed: 1, night: 0, lamps: [], animals: [], queue: [], kindleCd: 0, cells: [], cov: 0,
    pointers: new Map(), activity: 0, hush: 1, lastEvent: 0, lastMajor: -9, loud: -9, lastInput: 0, waveT: 14, waveX: -99, windEnd: -9, rise: 0, fall: 0, fallV: 1, aur: 0,
    crystals: [], stars: 0, starList: [], stamps: [], newStamps: [], clearTrace: true, sprites: [], puffs: [], shoot: null, constel: {}, fade: 1, fadeTo: 0, moon: 0, moonAsk: 0, lift: 0, liftTo: 0, warmth: 0,
    dark: null, log: [], lampSeq: 0, title: 1, holdBreath: 0, skyTouch: { az: 0, el: 0, w: 0 }, count: { taps: 0, drags: 0, moved: 0, pets: 0 }
  };
  let rnd = RNG(1);
  const CN = 128, CX = 62; // オーロラの帯：横 CN 点、X∈[-CX,CX]
  const cur = S.curtain = { S: new Float32Array(CN), A: new Float32Array(CN), d: new Float32Array(CN), v: new Float32Array(CN), C: new Float32Array(CN * 3), tex: new Float32Array(CN * 8) };

  // ---- 視点 ----
  const cam = S.cam = { eye: [0, 5.75, 12.8], pitch: 0, tx: .52, ty: .36, w: 1194, h: 834, VP: new Float32Array(16), right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, -1] };
  function updateCam() {
    const base = -8.3 * AZ + (Math.atan(.363) - Math.atan(cam.ty)) * .8, p = base + S.lift * 6.6 * AZ + Math.sin(S.t * .11) * .0012, y = Math.sin(S.t * .07) * .0022;
    const cp = Math.cos(p), sp = Math.sin(p), cy = Math.cos(y), sy = Math.sin(y); cam.pitch = p;
    const f = cam.fwd = [sy * cp, sp, -cy * cp], r = cam.right = [cy, 0, sy], u = cam.up = [-sy * sp, cp, cy * sp], e = cam.eye;
    const V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1]);
    M4.mul(cam.VP, M4.persp(cam.tx, cam.ty, .5, 160), V);
  }
  function resize(w, h) { cam.w = w; cam.h = h; const a = w / h; cam.tx = Math.min(.52, .40 * a); cam.ty = cam.tx / a; updateCam(); makeCells(); }
  function proj(x, y, z) { const m = cam.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(.5 + .5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * cam.w, (.5 - .5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * cam.h, w]; }
  function ray(px, py) { const a = (px / cam.w * 2 - 1) * cam.tx, b = (1 - py / cam.h * 2) * cam.ty, d = [0, 1, 2].map(i => cam.fwd[i] + cam.right[i] * a + cam.up[i] * b), l = Math.hypot(...d); return d.map(v => v / l); }
  function rayGround(px, py) {
    const d = ray(px, py), e = cam.eye; let t0 = 4;
    for (let t = 4; t < 36; t += .22) {
      const y = e[1] + d[1] * t; if (y < World.ground(e[0] + d[0] * t, e[2] + d[2] * t)) {
        let a = t0, b = t; for (let i = 0; i < 7; i++) { const m = (a + b) / 2; if (e[1] + d[1] * m < World.ground(e[0] + d[0] * m, e[2] + d[2] * m)) b = m; else a = m; }
        const x = e[0] + d[0] * b, z = e[2] + d[2] * b; if (z < -18.4) return null; return { x, z, t: b };
      } t0 = t;
    } return null;
  }
  const skyAt = (px, py) => { const d = ray(px, py); return { az: Math.atan2(d[0], -d[2]), el: Math.asin(d[1]) }; };

  // ---- 記録と「ひとつずつ」の指揮 ----
  const LOUD = new Set(['kindle', 'found', 'touchLamp', 'touchAnimal', 'crystal', 'lift', 'iceSong', 'wave']);
  function ev(name, cls = 'major', data) { S.log.push([+S.t.toFixed(2), cls, name, data]); if (S.log.length > 6000) S.log.splice(0, 1000); S.lastEvent = S.t; if (cls === 'major') S.lastMajor = S.t; if (LOUD.has(name)) S.loud = S.t; }
  const free = () => S.t - S.lastMajor > QUIET.majorGap;
  const lull = (a, dt) => S.t - S.loud > QUIET.lull || (a.lw = (a.lw || 0) + dt) > QUIET.lullMax; // 前の音の余韻が消えるのを待ってから、気配を出す。にぎやかなときも、待つのは lullMax まで

  // 木の枝先（手前がわ）の席。f: 木の高さの割合  side: 左右
  const treeH = t => (t.kind === 'fir' ? 3.8 : t.kind === 'fir2' ? 2.9 : 3.0) * t.s;
  function bough(t, f, side) {
    if (t.kind === 'bare') { const c = Math.cos(t.rot), s = Math.sin(t.rot), X = side < 0 ? -.72 : .62, Y = side < 0 ? 2.33 : 1.56, Z = side < 0 ? -.05 : .20; return { x: t.x + (X * c + Z * s) * t.s, y: t.y + Y * t.s, z: t.z + (-X * s + Z * c) * t.s }; }
    const hw = .95 * t.s * (1 - f) + .1; return { x: t.x + side * hw * .55, y: t.y + treeH(t) * f, z: t.z + hw * .86 + .22 };
  }

  // ---- 夜のはじまり ----
  const KINDS = ['rabbit', 'kit', 'fox', 'deer', 'owl', 'bear', 'seal', 'bird', 'bird', 'bird', 'momo'];
  function newNight(night, seed) {
    rnd = RNG(seed); World.build(night, seed);
    Object.assign(S, { night, seed, phase: 'play', phaseT: 0, lamps: [], animals: [], kindleCd: 0, cov: 0, waveT: 14, waveX: -99, aur: 0, crystals: [], stars: 0, starList: [], stamps: [], newStamps: [], clearTrace: true, puffs: [], shoot: null, constel: {}, moon: 0, moonAsk: 0, liftTo: 0, dark: null, lampSeq: 0, holdBreath: 0, warmth: 0, fallV: 1, allLit: 0, fullAt: S.t, worldDirty: true, sing: null, echoAt: 0, echoT: S.t, noseT: 9, fishScare: 0, fishSeen: false, sleepEnd: 0, first: null, crySeen: false });
    { const P = World.pond; S.fish = []; for (let i = 0; i < 5; i++) { const g = rnd() * TAU; S.fish.push({ x: P.x + Math.cos(g) * P.rx * .7, z: P.z + Math.sin(g) * P.rz * .7, th: rnd() * TAU, a: 0, ph: g, R: .92 + .17 * (i % 4), dir: i % 2 ? 1 : -1, v: 0 }); } }
    S.pointers.clear(); cur.d.fill(0); cur.v.fill(0); cur.A.fill(0);
    let bi = 0; const H = World.homes;
    for (const sp of KINDS) {
      const h = H[sp], d = Creatures.D[sp], a = {
        sp, id: S.animals.length, x: h.x, z: h.z, y: 0, th: h.th, st: 'hidden', stT: 0, wait: 0, warm: 0, breath: rnd() * TAU, walkAmt: 0, walkPhase: 0, sit: 1, crouch: .55, hy: 0, hp: .12, hr: 0, tail: 0, earDown: .5, earL: 0, earR: 0, lid: 0, lidTo: 0, blinkT: rnd.range(1, 4), eye: 0, eyeTo: 0, eyeT: 0,
        fly: 0, flap: 0, sq: 0, clap: 0, look: null, lookT: 0, lamp: null, seat: null, react: 0, pet: 0, sleepy: 0, found: false, skyw: 0, stepD: 0, twitch: 0, puffT: rnd.range(1, 4), bones: new Float32Array(160), scaleK: 1, path: null, perch: 0, light: 0, dark: 1, mound: sp === 'bear' ? 1 : 0, shadowSeen: false, cap: 0, shk: 0, sz: 0, tree: null, tilt: 0
      };
      a.y = World.ground(a.x, a.z);
      if (sp === 'owl') { a.y += 1.70; a.perch = 1; }
      if (sp === 'seal') { a.y -= .30; a.perch = 1; a.tilt = -.28; }
      if (sp === 'bird') { const sd = World.flip, off = [[1.18, 1.70, .27], [1.52, 1.745, .285], [.42, 1.36, .10]][bi]; const b = World.props.find(p => p.tag === 'bare'), c = Math.cos(b.rot), s = Math.sin(b.rot); a.x = b.x + (off[0] * c + off[2] * s); a.z = b.z + (-off[0] * s + off[2] * c); a.y = b.y + off[1]; a.perch = 1; a.bi = bi++; a.th = rnd.range(-.3, .3) + .2 * sd; }
      if (sp === 'momo') { a.tree = World.props.find(p => p.tag === 'momo'); Object.assign(a, bough(a.tree, .50, World.flip)); a.perch = 1; }
      a.home = { x: a.x, y: a.y, z: a.z, th: a.th }; Creatures.pose(a, a.bones); S.animals.push(a);
    }
    // 結晶は 12 粒を使い回す
    for (let i = 0; i < 12; i++) S.crystals.push({ on: false, v: i % 8, x: 0, y: 0, z: 0, r: 0, s: .2, a: 0, spin: 0, st: 'off', t: 0 });
    makeCells(); updateCurtain(0); ev('night', 'micro', night);
  }
  function makeCells() {
    S.cells = []; if (!World.pond) return; const L = S.lift; S.lift = 0; updateCam();
    for (let z = -16.5; z <= 5; z += 1.35) for (let x = -14; x <= 14; x += 1.35) {
      const y = World.ground(x, z), p = proj(x, y, z); if (p[0] < cam.w * .035 || p[0] > cam.w * .965 || p[1] > cam.h * .965 || p[1] < 0) continue;
      const h = rayGround(p[0], p[1] - 1); if (!h || Math.hypot(h.x - x, h.z - z) > 1.0) continue;
      if (World.props.some(t => t.kind !== 'bush' && Math.hypot(t.x - x, t.z - z) < t.rad)) continue;
      if (hitTree(p[0], p[1], h.t)) continue; // 木の陰は、灯しようがないので数えない
      S.cells.push({ x, z, l: 0, sx: p[0], sy: p[1] });
    } S.lift = L; updateCam();
  }

  // ---- 明かり ----
  const win = (d, R = LR) => { const q = 1 - (d / R) ** 2; return q > 0 ? q * q : 0; };
  const COLS = [oklch(.83, .100, 68), oklch(.85, .055, 212), oklch(.83, .092, 25)];
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const noteOf = (z) => 293.66 * Math.pow(2, PENTA[clamp(Math.round((4.5 - z) / 21 * 10), 0, 10)] / 12); // 遠いほど高い
  const panOf = (x) => clamp(x / 13, -1, 1) * .7;
  function clearSpot(x, z, self, gap = .75) { // 木や動物に重ならない場所へ、そっとずらす
    for (let it = 0; it < 4; it++) {
      for (const p of World.props) { const r = p.rad + .42; const d = Math.hypot(x - p.x, z - p.z); if (d < r) { let nx = d > .01 ? (x - p.x) / d : 0, nz = d > .01 ? (z - p.z) / d : 1; if (nz < .2) nz = .2 + nz * .15; const n = Math.hypot(nx, nz); x = p.x + nx / n * r; z = p.z + nz / n * r; } } // 木の裏ではなく、手前へ
      for (const a of S.animals) { if (a.sp === 'bird' || a.sp === 'momo' || (a.perch && a.sp === 'owl')) continue; const r = a.sp === 'bear' ? 2.0 : a.sp === 'seal' && a.perch ? 1.45 : gap + .25; const d = Math.hypot(x - a.x, z - a.z); if (d < r) { const nx = d > .01 ? (x - a.x) / d : 0, nz = d > .01 ? (z - a.z) / d : 1; x = a.x + nx * r; z = a.z + nz * r; } }
      for (const l of S.lamps) if (l !== self && !l.held && l.kind !== 2) { const d = Math.hypot(x - l.x, z - l.z); if (d < 1.15) { const nx = d > .01 ? (x - l.x) / d : 1, nz = d > .01 ? (z - l.z) / d : 0; x = l.x + nx * 1.17; z = l.z + nz * 1.17; } }
    }
    return [clamp(x, -14, 14), clamp(z, -18, 5.4)];
  }
  function kindAt(l) { return World.pondR(l.x, l.z) < .97 ? 1 : 0; }
  function setKind(l) { if (l.tree) { l.kind = 2; l.h = l.th; } else { l.kind = kindAt(l); l.h = l.kind ? .62 : .78; } l.gy = World.ground(l.x, l.z); l.col = COLS[l.kind]; l.f = noteOf(l.z); }
  function addLamp(x, z, tree, th) {
    const l = { x, z, tx: x, tz: z, gy: 0, h: .8, kind: 0, tree: tree || null, th: th || 0, st: 'ember', b: 0, g: 0, held: false, order: S.lampSeq++, fl: rnd() * 99, pulse: 0, sky: 0, thread: -1, ember: 0, dim: 1, col: COLS[0], f: 440, dirty: 2, t: 0, lit: false };
    setKind(l); S.lamps.push(l); return l;
  }
  function kindle(l) { l.st = 'kindle'; l.t = 0; l.dirty = 60; ev('kindle', 'major', S.lamps.length); Sound.kindle(l.f, panOf(l.x), l.kind); burst(l.x, l.gy + .15, l.z, 5, l.col, .5); if (l.kind === 1) S.fishScare = Math.max(S.fishScare, .5); if (l.kind === 0) stamp(l.x, l.z, .55, 0, 0, .35); if (S.phase === 'after') l.thread = 0; }
  function pulse(l, soft) { l.pulse = 1; l.touch = (l.touch || 0) + 1; Sound.lamp(l.f, panOf(l.x), l.kind, soft ? .45 : .7); if (l.kind === 1 && !l.held) { S.fishScare = 1; sing(l); } }
  function sing(l) { if (S.sing && S.sing.t < 2.2) return; S.sing = { x: l.x, z: l.z, t: 0, from: l }; Sound.ice(panOf(l.x)); ev('iceSong', 'micro'); } // 氷が鳴り、割れ目の光が輪になって広がる

  function touchLamp(l, soft) { if (l.lit) pulse(l, soft); else { l.pulse = 1; if (l.st === 'ember') S.first = l; Sound.tick(panOf(l.x)); } burst(l.x, l.gy + (l.kind === 2 ? l.h : .4), l.z, 2, l.col, .45); ev('touchLamp', 'input'); } // 種火にさわると、次に灯る

  // ---- 雪の跡 ----
  function stamp(x, z, r, ang, kind, amt) { const s = [x, z, r, ang, kind, amt]; S.newStamps.push(s); if (S.stamps.length < 4000) S.stamps.push(s); }
  function burst(x, y, z, n, col, sp) { for (let i = 0; i < n; i++) { const a = rnd() * TAU; puff(x + Math.cos(a) * .15, y, z + Math.sin(a) * .15, Math.cos(a) * .25 * sp, rnd.range(.25, .6) * sp, Math.sin(a) * .25 * sp, rnd.range(.10, .2), rnd.range(1.2, 2.2), col, .16, 0); } }
  function puff(x, y, z, vx, vy, vz, s, life, col, a, kind, g = 0, b = 0) { if (S.puffs.length > 90) S.puffs.shift(); S.puffs.push({ x, y, z, vx, vy, vz, s, life, t: 0, col, a, kind, g, b }); }
  const snowCol = (x, z) => { const [m, w] = lightAt(x, z), c = w ? w.col : [0, 0, 0]; return [.020 + c[0] * m * .66, .026 + c[1] * m * .66, .044 + c[2] * m * .66]; }; // 雪は自分で光らない。暗い所では、夜の色のまま落ちる（約1）
  function lumps(x, y, z, w, n, up) { const c = snowCol(x, z); for (let i = 0; i < n; i++) puff(x + w * ((i + rnd.range(.1, .9)) / n * 2 - 1), y + rnd.range(-.18, .18), z + rnd.range(0, w), rnd.range(-.5, .5), up * rnd.range(.6, 1.3), rnd.range(.05, .45), rnd.range(.05, .11), rnd.range(.9, 1.4), c, .85, 2, 6.5); } // こぼれ落ちる雪のかたまり

  // ---- 指 ----
  const WIDE = { deer: .55, bear: 1.0, fox: .42, owl: .34, rabbit: .32, kit: .34, seal: .48, bird: .27, momo: .27 };
  const ppm = (w) => cam.w / (2 * cam.tx) / w; // 1m の画素数
  function hitAnimal(px, py) { // [だれ, 近さ 0..1]。体の形のだ円で見る（小さい子は指の太さまで広げる）
    let best = null, bd = 1; for (const a of S.animals) { if (!a.found) continue; const d = Creatures.D[a.sp], p = proj(a.x, a.y + d.tall * d.scale * .45, a.z), k = ppm(p[2]) * d.scale; const q = Math.hypot((px - p[0]) / Math.max(27, WIDE[a.sp] * k), (py - p[1]) / Math.max(29, d.tall * .56 * k)); if (q < bd) { bd = q; best = a; } } return [best, bd];
  }
  function hitLamp(px, py) { let b = null, bd = 1; for (const l of S.lamps) { if (l.held) continue; const p = proj(l.x, l.gy + (l.kind === 2 ? l.h : .45), l.z), q = Math.hypot(px - p[0], (py - p[1]) * .9) / Math.max(30, .52 * ppm(p[2])); if (q < bd) { bd = q; b = l; } } return [b, bd]; }
  function hitCrystal(px, py, R = 46) { for (const c of S.crystals) if (c.st === 'fall' && c.a > .25) { const p = proj(c.x, c.y, c.z); if (Math.hypot(px - p[0], py - p[1]) < R) return c; } return null; }
  function hitTree(px, py, tmax) {
    let b = null; for (const p of World.props) { if (p.kind !== 'fir' && p.kind !== 'fir2' && p.kind !== 'bare') continue; const H = (p.kind === 'fir' ? 3.8 : p.kind === 'fir2' ? 2.9 : 3.0) * p.s;
      for (let f = .22; f < .92; f += .07) { const hw = p.kind === 'bare' ? .28 : .95 * p.s * (1 - f) + .1, q = proj(p.x, p.y + H * f, p.z), k = cam.w / (2 * cam.tx) / q[2]; if (Math.abs(px - q[0]) < hw * k && Math.abs(py - q[1]) < H * .05 * k + 4 && q[2] < tmax + 1.5 && (!b || q[2] < b.w)) b = { p, y: H * f, hw, w: q[2] }; } } return b;
  }
  const moonPos = () => { const f = -World.flip; return { az: f * 19.5 * AZ, el: 8.0 * AZ }; };
  const dirOf = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
  function skyProj(az, el) { const d = dirOf(az, el), e = cam.eye; return proj(e[0] + d[0] * 100, e[1] + d[1] * 100, e[2] + d[2] * 100); }

  function down(id, px, py) {
    S.lastInput = S.t; S.title = 0; S.count.taps++; S.activity += .42;
    const P = { x: px, y: py, sx: px, sy: py, t: S.t, lamp: null, mode: 'none', moved: 0, fresh: false, v: 0 }; S.pointers.set(id, P);
    if (S.phase === 'sleep') { const g = rayGround(px, py); if (g) burst(g.x, World.ground(g.x, g.z) + .1, g.z, 3, [.32, .38, .52], .4); else touchSky(px, py, .3); ev('hushTouch', 'input'); return 'asleep'; } // おやすみのあいだは、雪がそっと舞うだけ
    const [l, lq] = hitLamp(px, py), [a, aq] = hitAnimal(px, py), c = hitCrystal(px, py, a ? 20 : 46); if (c) { catchCrystal(c); P.mode = 'crystal'; if (l) { P.mode = 'lamp'; P.lamp = l; } return 'crystal'; } // 結晶ごしでも、灯ろうは運べる
    if (a && !(l && lq < aq)) { P.mode = 'pet'; P.animal = a; touchAnimal(a); return P.mode; }
    if (l) { P.mode = 'lamp'; P.lamp = l; touchLamp(l); return P.mode; }
    const g = rayGround(px, py), tr = hitTree(px, py, g ? g.t : 99);
    if (tr && S.lamps.filter(q => q.tree === tr.p).length < 1 && S.lamps.length < MAXL) {
      const w = proj(tr.p.x, tr.p.y + tr.y, tr.p.z), k = cam.w / (2 * cam.tx) / w[2], ox = clamp((px - w[0]) / k, -tr.hw * .8, tr.hw * .8);
      const L = addLamp(tr.p.x + ox, tr.p.z + tr.hw * .85 + .18, tr.p, tr.y - .1); L.gy = tr.p.y; shed(tr.p); P.mode = 'lamp'; P.lamp = L; P.fresh = true; ev('ember', 'input'); Sound.tick(panOf(L.x)); return P.mode;
    }
    if (tr) { shed(tr.p); P.mode = 'tree'; ev('tree', 'input'); return P.mode; }
    if (!g) {
      const m = moonPos(), q = skyProj(m.az, m.el); if (Math.hypot(px - q[0], py - q[1]) < 62) { tapMoon(); P.mode = 'moon'; return P.mode; }
      P.mode = 'sky'; touchSky(px, py, 1); ev('sky', 'input'); Sound.star(px / cam.w); return P.mode;
    }
    const near = S.lamps.find(q => q.kind !== 2 && Math.hypot(q.x - g.x, q.z - g.z) < 1.1);
    if (near) { P.mode = 'lamp'; P.lamp = near; touchLamp(near, true); return P.mode; }
    if (S.lamps.length >= MAXL) { burst(g.x, World.ground(g.x, g.z) + .1, g.z, 4, [.5, .6, .8], .5); ev('snow', 'input'); return P.mode; }
    const [x, z] = clearSpot(g.x, g.z); const L = addLamp(x, z); P.mode = 'lamp'; P.lamp = L; P.fresh = true; ev('ember', 'input'); Sound.tick(panOf(x)); return P.mode;
  }
  function move(id, px, py) {
    const P = S.pointers.get(id); if (!P) return; const d = Math.hypot(px - P.x, py - P.y); P.moved += d; P.v += d; P.x = px; P.y = py; S.lastInput = S.t;
    if (P.mode === 'lamp' && !P.lamp.held && Math.hypot(px - P.sx, py - P.sy) > 13) lift(P);
    if (P.mode === 'sky') touchSky(px, py, 1);
    if (P.mode === 'crystal' || P.mode === 'sky' || P.lamp) { const c = hitCrystal(px, py); if (c) catchCrystal(c); }
    if (P.mode === 'pet') { const a = P.animal; if (P.moved > 20) { if (a.pet <= .01) { S.count.pets++; ev('pet', 'input', a.sp); } a.pet = 1; } }
  }
  function lift(P) {
    const l = P.lamp; if (l.held || !S.lamps.includes(l)) return; l.held = true; l.wasLit = l.lit; l.st = 'held'; if (l.tree) { l.tree = null; } S.count.drags++; if (l.lit) { S.count.moved++; l.touch = (l.touch || 0) + 1; } ev('lift', 'input'); Sound.lamp(l.f, panOf(l.x), l.kind, .4);
  }
  function up(id) {
    const P = S.pointers.get(id); if (!P) return; S.pointers.delete(id); S.lastInput = S.t; const l = P.lamp;
    if (l && l.held) {
      l.held = false; const near = S.lamps.find(q => q !== l && !q.held && q.kind !== 2 && Math.hypot(q.x - l.x, q.z - l.z) < .9);
      if (P.fresh && near) { S.lamps.splice(S.lamps.indexOf(l), 1); for (const a of S.animals) if (a.lamp === l) a.lamp = near; if (near.lit) pulse(near); ev('merge', 'input'); return; }
      const [x, z] = clearSpot(l.x, l.z, l); l.tx = x; l.tz = z; l.settle = true; l.lit = false; kindle(l);
    }
  }
  function touchSky(px, py, w) {
    const s = skyAt(px, py), T = S.skyTouch; const X = Math.tan(s.az) * 50, i = clamp(Math.round((X / CX * .5 + .5) * (CN - 1)), 0, CN - 1);
    for (let k = -9; k <= 9; k++) { const j = i + k; if (j >= 0 && j < CN) cur.v[j] += Math.exp(-k * k / 18) * 1.6 * w; }
    if (S.aur > .3 && S.t - (S.skyNote || 0) > .42) { S.skyNote = S.t; Sound.aurora(px / cam.w); ev('ripple', 'input'); }
    T.az = s.az; T.el = s.el; T.w = 1;
  }
  function tapMoon() { if (S.phase === 'after' && S.moonAsk > .5) { // 合図が出ていれば、さわがしくても一度で眠る（約5）
    ev('sleep'); S.phase = 'sleep'; S.phaseT = 0; S.sleepEnd = clamp(2.8 + S.lamps.length * .17, 4.4, 7.4); for (const a of S.animals) if (a.found && (!a.lamp || !S.lamps.includes(a.lamp))) a.sleepy = 2; Sound.sleep(); } else { S.moon = 1; ev('moon', 'input'); Sound.star(.5); } }
  function shed(p) { // 枝の雪が そっと落ちる
    if (S.t - (p.shedT || -9) < 1.5) return; p.shedT = S.t; p.shed = 1; Sound.fusa(panOf(p.x)); const h = p.kind === 'bare' ? 1.8 : 1.7; lumps(p.x, p.y + h * p.s * .8, p.z + .5 * p.s, .5 * p.s, 7, .1);
    const c = snowCol(p.x, p.z + .8); for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = rnd.range(.3, .8) * p.s; puff(p.x + Math.cos(a) * r, p.y + h * p.s * rnd.range(.5, 1.1), p.z + Math.abs(Math.sin(a)) * r + .2, 0, -.35, 0, rnd.range(.14, .32), rnd.range(1.4, 2.4), c, .30, 1); }
  }
  function catchCrystal(c) { c.st = 'caught'; c.t = 0; const p = proj(c.x, c.y, c.z); c.px = p[0]; c.py = p[1]; S.stars++; { const i = S.stars, u = (i * .618034) % 1, v = (i * .754877) % 1; c.star = { az: (u - .5) * .92, el: .105 + v * .12 }; } ev('crystal', 'input', S.stars); Sound.crystal(c.v, p[0] / cam.w); }
  function touchAnimal(a) { a.react = 1; a.reactT = 0; a.sleepy = 0; a.lookAt = null; a.look = cam.eye.slice(); a.lookT = 2.5; ev('touchAnimal', 'input', a.sp); Sound.animal(a.sp, panOf(a.x), .7); if (a.sp === 'owl' && !S.echoAt) S.echoAt = S.t + 2.9; }
  function shake(a) { const k = a.cap; a.shk = 1; a.capGo = true; const H = VOICE(a).tall * VOICE(a).scale, w = .16 + H * .16; lumps(a.x, a.y + H * .92, a.z, w, 4 + 10 * k, .35); lumps(a.x, a.y + H * .6, a.z + .1, w * 1.5, 2 + 6 * k, .1); Sound.shake(panOf(a.x)); ev('shake', 'input', a.sp); }

  // ---- 動物 ----
  const VOICE = a => Creatures.D[a.sp];
  function lightAt(x, z) { let m = 0, who = null, sum = 0; for (const l of S.lamps) { const v = l.g * l.dim * win(Math.hypot(l.x - x, l.z - z), 5.4); sum += v; if (v > m) { m = v; who = l; } } return [m, who, sum]; }
  function setSt(a, st) { a.st = st; a.stT = 0; }
  function seatFor(a, l) { // 明かりのまわりの、あいている席
    const d = VOICE(a), R = d.seat + (a.sp === 'bird' ? a.bi * .18 : 0); let best = null, bs = 1e9;
    if (a.sp === 'bird' && l.kind === 0 && !S.animals.some(o => o !== a && o.lamp === l && o.seat && o.seat.top)) return { x: l.x, z: l.z, y: l.gy + .782 * LAMP_S, top: true };
    for (const g of [Math.PI, 0, -2.55, -.6, 2.75, .4, -1.9, -1.25, 2.3, .85]) {
      const x = l.x + Math.cos(g) * R, z = l.z + Math.sin(g) * R; let s = Math.hypot(x - a.x, z - a.z) * .35 + (Math.sin(g) > .5 ? 1.2 : 0) + (Math.abs(Math.cos(g)) < .6 ? 1.6 : 0);
      if (Math.abs(x) > 13 || z > 5 || z < -17.5) s += 9;
      for (const p of World.props) if (Math.hypot(x - p.x, z - p.z) < Math.max(p.rad, p.kind[0] === 'f' ? .92 * p.s : 0) + d.scale * .4) s += 8;
      for (const o of S.lamps) if (o !== l && o.kind !== 2 && Math.hypot(x - o.x, z - o.z) < .95) s += 6;
      for (const o of S.animals) if (o !== a) { const q = o.seat && o.st !== 'hidden' ? o.seat : o; if (o.sp === 'momo' || (o.sp === 'bird' && o.seat && o.seat.top)) continue; const m = o.sp === 'bear' ? 2.1 : (VOICE(o).seat * .5 + d.seat * .45); if (Math.hypot(x - q.x, z - q.z) < m) s += 7; }
      const pr = proj(x, World.ground(x, z), z); if (pr[0] < 40 || pr[0] > cam.w - 40 || pr[1] > cam.h - 8) s += 8;
      if (s < bs) { bs = s; best = { x, z, y: World.ground(x, z) }; }
    } return best;
  }
  function facing(a, l) { const e = cam.eye, c = Math.atan2(e[0] - a.x, e[2] - a.z), k = l ? Math.atan2(l.x - a.x, l.z - a.z) : c; return c + clamp(angDiff(c, k), -1.5, 1.5) * .52; }
  function nearLamp(a) { let b = null, bs = 1e9; for (const l of S.lamps) { if (l.g < .2 || l.held) continue; const n = S.animals.filter(o => o !== a && o.lamp === l && o.found).length, s = Math.hypot(l.x - a.x, l.z - a.z) + n * 1.5 + (l.kind === 2 ? 1 : 0); if (s < bs) { bs = s; b = l; } } return b; }
  function reveal(a) {
    a.found = true; a.shadowSeen = true; setSt(a, 'greet'); a.look = cam.eye.slice(); a.lookT = 2.2; a.lid = 1; a.earDown = 0;
    if (!S.constel[a.sp] && a.sp !== 'kit') S.constel[a.sp] = { p: 0, t: S.t };
    ev('found', 'major', a.sp); Sound.found(a.sp, panOf(a.x)); a.seen = S.t; if (a.sp === 'owl') S.echoAt = S.t + 3.4; burst(a.x, a.y + .5, a.z, 4, VOICE(a).tone[0], .6);
  }
  // 道すじのいちばん速い所が lim（m/s）になる長さ（秒）
  const fit = (f, lim) => { let m = 0, q = f(0); for (let i = 1; i <= 60; i++) { const r = f(i / 60); m = Math.max(m, Math.hypot(r[0] - q[0], r[1] - q[1], r[2] - q[2]) * 60); q = r; } return m / lim; };
  const flyAt = (p, s, v) => { const u = sstep(0, 1, v); return [lerp(p.x0, s.x, u), lerp(p.y0, s.y, u) + Math.sin(Math.PI * u) * p.arc, lerp(p.z0, s.z, u)]; };
  function moveBy(a, q, dt, lim = QUIET.maxGlide) { const x = q[0] - a.x, y = q[1] - a.y, z = q[2] - a.z, D = Math.hypot(x, y, z), k = Math.min(1, lim * dt / Math.max(D, 1e-6)); a.x += x * k; a.y += y * k; a.z += z * k; return D * (1 - k); } // 行き先が動いても、上限の速さを守る。返り値は残りの遅れ
  function goTo(a, l) { a.lamp = l; a.seat = seatFor(a, l); a.perchTo = !!a.seat.top; if (VOICE(a).flyer || (a.sp === 'seal' && a.perch)) { a.path = { x0: a.x, y0: a.y, z0: a.z, t: 0, arc: a.sp === 'seal' ? .25 : a.sp === 'owl' ? .9 : .6 }; a.path.d = Math.max(.9, fit(v => flyAt(a.path, a.seat, v), a.sp === 'seal' ? 1.0 : 1.9)); } a.perch = 0; setSt(a, 'walk'); a.sleepy = 0; }

  function updAnimal(a, dt) {
    const d = VOICE(a), calm = S.hush; a.stT += dt; a.breath += dt * (a.sleepy > .5 ? 1.1 : 1.7);
    const [m, who, sum] = lightAt(a.x, a.z); a.light = m; let walk = 0, lidTo = 0, crouch = .0, sit = 1, earDown = 0;
    // --- 見つかるまで ---
    if (a.st === 'hidden') {
      crouch = .55; earDown = .45; a.eyeT -= dt; a.eye = damp(a.eye, a.eyeT > 0 ? 1 : 0, 2.2, dt);
      if (a.sp === 'kit') { const r = S.animals[0]; if (r.found && r.stT > 1.5 && r.st !== 'greet' && calm > .4) { a.stT = 9; if (free()) { reveal(a); } } }
      else if (a.sp === 'bird' && a.bi > 0) { const b = S.animals.find(o => o.sp === 'bird' && o.bi === 0); if (b.found && b.st !== 'greet' && b.stT > .5 + a.bi * 1.1 && free()) reveal(a); }
      else if (m > .20 && free() && lull(a, dt)) { a.lw = 0; setSt(a, 'shadow'); a.wait = 0; if (!a.shadowSeen) { a.shadowSeen = true; ev('shadow', 'major', a.sp); Sound.shadow(a.sp, panOf(a.x)); } }
    } else if (a.st === 'shadow') { // 影だけ見えている。静かにしていると出てくる
      a.eye = damp(a.eye, .35, 1.2, dt); crouch = .4 * (1 - calm); earDown = 1 - calm;
      if (m < .09) { setSt(a, 'hidden'); }
      if (who) a.look = [who.x, who.gy + who.h, who.z];
      const near = who && Math.hypot(who.x - a.x, who.z - a.z) < 2.9 ? 1 : .32; a.wait += dt * near * (calm > .45 ? .5 + .5 * calm : .24); // さわがしくても、ゆっくりなら出てくる
      if (a.sp === 'bear') { if (sum > .5) a.warm += dt * Math.min(1.6, sum) * .22; if (a.warm > 1 && free()) reveal(a); }
      else if (a.wait > 1.9 && free() && !(who && who.held && a.stT < 3)) reveal(a);
    } else if (a.st === 'greet') { a.eye = damp(a.eye, 0, 2, dt); if (a.stT < .5) lidTo = 1; if (a.stT > 1.0 && a.stT < 1.45) lidTo = 1; if (a.stT > 2.1) { if (a.sp === 'bear' || d.tree) setSt(a, 'rest'); else { const l = nearLamp(a) || who; if (l) goTo(a, l); else setSt(a, 'rest'); } } }
    // --- 歩く・飛ぶ ---
    else if (a.st === 'walk') {
      const l = a.lamp; if (a.path && a.path.glide) walk = glide(a, dt); else if (!l || !S.lamps.includes(l)) { a.lamp = nearLamp(a); if (a.lamp) goTo(a, a.lamp); else setSt(a, 'rest'); }
      else if (a.path) {
        const p = a.path; if (l.held && !p.moving) { a.seat = { x: l.x - .9, z: l.z - .5, y: World.ground(l.x, l.z) }; }
        p.t = Math.min(1, p.t + dt / p.d); const s = a.seat, ox = a.x, oz = a.z, left = moveBy(a, flyAt(p, s, p.t), dt, a.sp === 'seal' ? 1.25 : QUIET.maxGlide); if (Math.hypot(a.x - ox, a.z - oz) > 1e-4) a.th += angDiff(a.th, Math.atan2(a.x - ox, a.z - oz)) * Math.min(1, dt * 3) * .7;
        a.fly = d.flyer ? sstep(0, .12, p.t) * sstep(1, .86, p.t) : 0; a.flap += dt * (a.sp === 'owl' ? 5.5 : 15); if (a.sp === 'seal') { a.tilt = damp(a.tilt || 0, 0, 2, dt); walk = .6; a.walkPhase += dt * 4; } sit = 0;
        if (p.t >= 1 && left < .05) { a.path = null; a.fly = 0; a.perch = 0; setSt(a, l.held ? 'follow' : 'rest'); arrive(a); }
      } else {
        const tx = a.seat.x, tz = a.seat.z, dx = tx - a.x, dz = tz - a.z, D = Math.hypot(dx, dz); sit = 0;
        if (D < .10) { setSt(a, 'rest'); arrive(a); } else walk = step(a, dx / D, dz / D, D, dt, calm, d);
        if (a.stT > 26) { setSt(a, 'rest'); a.seat = { x: a.x, z: a.z, y: a.y }; }
      }
      if (calm < .4 && !d.tree) { crouch = .3; earDown = .7; } a.lookT = 0; a.look = l && S.lamps.includes(l) ? [l.x, l.gy + .6, l.z] : null;
    }
    // --- 明かりについていく ---
    else if (a.st === 'follow') {
      const l = a.lamp; sit = 0; if (!l || !S.lamps.includes(l)) setSt(a, 'rest'); else if (!l.held) goTo(a, l);
      else { const dx = l.x - a.x, dz = l.z - a.z, D = Math.hypot(dx, dz), R = d.seat + .55; a.look = [l.x, l.gy + .8, l.z]; if (D > R + (a.walkAmt > .3 ? 0 : .5)) { if (d.flyer) { a.seat = { x: l.x - dx / D * R, z: l.z - dz / D * R, y: 0 }; a.seat.y = World.ground(a.seat.x, a.seat.z); a.path = { x0: a.x, y0: a.y, z0: a.z, t: 0, arc: .5 }; a.path.d = Math.max(.9, fit(v => flyAt(a.path, a.seat, v), 1.9)); setSt(a, 'walk'); a.path.moving = 1; } else walk = step(a, dx / D, dz / D, D - R + .5, dt, calm, d); } else sit = .6; if (D > 9) { setSt(a, 'rest'); } }
    }
    // --- やすむ ---
    else if (a.st === 'rest') {
      if (d.tree) treeLife(a); else if (a.sp !== 'bear') { const l = a.lamp; if (l && S.lamps.includes(l)) { if (l.held && Math.hypot(l.x - a.x, l.z - a.z) > d.seat + .4) setSt(a, 'follow'); else if (!l.held && a.stT > 1 && Math.hypot(l.x - a.x, l.z - a.z) > d.seat + 1.3) goTo(a, l); } else { const n = nearLamp(a); if (n && Math.hypot(n.x - a.x, n.z - a.z) < 9) goTo(a, n); }
        for (const p of S.pointers.values()) if (p.lamp && p.lamp.held && p.lamp !== a.lamp && Math.hypot(p.lamp.x - a.x, p.lamp.z - a.z) < 1.9) { a.lamp = p.lamp; setSt(a, 'follow'); ev('followme', 'input', a.sp); } }
      let th = a.sp === 'bear' ? a.home.th : facing(a, a.lamp); if (a.hear > 0) { a.hear -= dt; earDown = -.75; if (a.sp !== 'bear') { const h = Math.atan2(a.hearAt.x - a.x, a.hearAt.z - a.z), r = angDiff(a.th, h); th = Math.abs(r) > .7 ? h - Math.sign(r) * .7 : a.th; } }
      a.th += angDiff(a.th, th) * Math.min(1, dt * (a.hear > 0 ? 3.2 : 1.6));
      const awake = S.phase === 'hush' || S.phase === 'thread' || (S.phase === 'after' && S.phaseT < 45); a.sleepy = awake ? 0 : a.sleepy + dt / 60; if (S.fallV > .3 && a.pet <= 0 && a.react <= 0 && !a.capGo) { const c = a.cap; a.cap = Math.min(1, a.cap + dt / QUIET.capTime); if (c < .5 && a.cap >= .5) ev('cap', 'micro', a.sp); } if (a.sleepy > 1) { lidTo = 1; earDown = .35; }
      a.lookT -= dt; if (a.lookT <= 0) pickGaze(a);
    }
    // --- 背につもった雪は、さわられたり動いたりすると、ぷるっと落とす ---
    if (a.cap > .12 && !a.capGo && (a.react > 0 || a.pet > .5 || a.walkAmt > .15 || a.st !== 'rest')) shake(a); if (a.capGo) { a.cap = damp(a.cap, 0, 5, dt); if (a.cap < .01) { a.cap = 0; a.capGo = false; } }
    a.shk = damp(a.shk, 0, 2.4, dt); a.roll = a.shk > .02 ? Math.sin(S.t * 19) * .075 * a.shk : a.wag || 0;
    // --- なでる・さわる ---
    if (a.pet > 0) { const on = [...S.pointers.values()].some(p => p.animal === a); a.pet = on ? 1 : damp(a.pet, 0, 1.6, dt) - .001; lidTo = Math.max(lidTo, .92); earDown = .25; a.hr = damp(a.hr, .22 * Math.sin(S.t * 1.3), 3, dt); } else a.hr = damp(a.hr, a.tiltHead || 0, 2.5, dt);
    let hyAdd = 0, hpAdd = 0, sq = 0; a.clap = 0;
    if (a.react > 0) {
      a.reactT += dt; const u = a.reactT, k = Math.max(0, 1 - u / 1.7); if (u > 1.7) a.react = 0; const b = Math.sin(clamp(u / 1.7) * Math.PI);
      if (a.sp === 'owl') hyAdd = sstep(0, 1.6, u) * TAU; else if (a.sp === 'deer') hpAdd = b * .55; else if (a.sp === 'seal') a.clap = Math.max(0, Math.sin(u * 7.5)) * k; else if (a.sp === 'bear') { hpAdd = -b * .30; lidTo = b > .5 ? 1 : lidTo; } else if (a.sp === 'bird') sq = b * .16; else if (a.sp === 'fox') a.tail = Math.sin(u * 5) * .5 * k; else if (d.glide && a.st === 'rest') { sq = -.13 * Math.sin(u * 7.4) * k; hpAdd = -.26 * b; a.tail = Math.sin(u * 7.4) * .55 * k; } else if (d.hop && a.st === 'rest') { walk = b * .8; a.walkPhase += dt * 6.5; }
    }
    if (a.sz > 0) { const u = 2.0 - (a.sz -= dt); if (u < .7) hyAdd += .10 * Math.sin(u * 14); else if (u < 1.2) { hpAdd -= .40 * sstep(.7, 1.15, u); lidTo = 1; } else if (u < 1.7) { hpAdd += .52 * (1 - sstep(1.25, 1.7, u)); lidTo = 1; if (!a.szGo) { a.szGo = true; const n = noseOf(a), f = a.th + a.hy; for (let i = 0; i < 9; i++) puff(n[0], n[1], n[2], Math.sin(f) * rnd.range(.7, 1.6) + rnd.range(-.25, .25), rnd.range(-.1, .4), Math.cos(f) * rnd.range(.7, 1.6), rnd.range(.035, .07), rnd.range(.6, 1.1), snowCol(n[0], n[2]), .85, 2, .8); Sound.sneeze(a.sp, panOf(a.x)); } } else if (a.sz <= 0) a.szGo = false; }
    if (S.waveX > -90 && a.found && Math.abs(S.waveX - a.x) < 1.6 && a.st === 'rest') { lidTo = Math.max(lidTo, .55); earDown = Math.max(earDown, .4); a.tail += Math.sin(S.t * 6) * .01; } // 風が通ると、目をほそめる
    if (a.sp === 'owl') sit = 1;
    a.walkAmt = damp(a.walkAmt, walk, 6, dt); a.sit = damp(a.sit, sit, 2.2, dt); a.crouch = damp(a.crouch, crouch, 3, dt); a.earDown = damp(a.earDown, earDown, 3.5, dt); a.sq = sq + (a.sp === 'bird' ? .02 * Math.sin(a.breath) : 0);
    // 頭の向き
    let hy = 0, hp = d.sitter ? -.02 : 0; if (S.phase === 'hush' || S.phase === 'thread' || (S.phase === 'after' && S.phaseT < 16 && a.lookT <= 0)) a.look = [a.x * .4, 34, -60];
    if (a.look && a.sleepy <= 1) { const e = d.eyeY * d.scale, dx = a.look[0] - a.x, dy = a.look[1] - (a.y + e), dz = a.look[2] - a.z; hy = clamp(angDiff(a.th, Math.atan2(dx, dz)), -1.15, 1.15); hp = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -.62, .45); if (Math.abs(angDiff(a.th, Math.atan2(dx, dz))) > 2.1) hy *= .3; }
    if (a.sleepy > 1) hp = .32; a.hy = damp(a.hy, hy, 2.0, dt); a.hp = damp(a.hp, hp + hpAdd, 2.4, dt); a.hyE = a.hy;
    // まばたき・耳・尾
    a.blinkT -= dt; if (a.blinkT < 0) a.blinkT = 2.5 + rnd() * 4.5; if (a.blinkT < .16) lidTo = 1; a.lid = damp(a.lid, lidTo, lidTo ? (a.blinkT < .16 ? 22 : 5) : 9, dt);
    a.twitch = damp(a.twitch, 0, 1.5, dt); a.earL = a.twitch * Math.sin(S.t * 17) * (a.id & 1 ? 1 : .2); a.earR = a.twitch * Math.sin(S.t * 17 + 1) * (a.id & 1 ? .2 : 1);
    if (!(a.sp === 'fox' && a.react > 0)) a.tail = damp(a.tail, .16 * Math.sin(S.t * .8 + a.id) + a.walkAmt * .2 * Math.sin(a.walkPhase), 3, dt);
    if (a.mound > 0 && a.found) { a.mound = Math.max(0, a.mound - dt * .42); if (rnd() < dt * 7) puff(a.x + rnd.range(-1, 1), a.y + a.mound, a.z + rnd.range(-.2, 1.3), rnd.range(-.3, .3), .1, .2, .3, 1.8, [.45, .52, .68], .18, 1); }
    a.puffT -= dt; if (a.puffT < 0 && a.found && a.sp !== 'bird') { a.puffT = 3.2 + rnd() * 2; const e = d.eyeY * d.scale * .92, f = a.th + a.hy; puff(a.x + Math.sin(f) * .6 * d.scale, a.y + e, a.z + Math.cos(f) * .6 * d.scale, Math.sin(f) * .16, .12, Math.cos(f) * .16, .14 * d.scale, 1.9, [.42, .47, .58], .10, 1); }
    a.dark = damp(a.dark, a.found ? 0 : clamp(1 - (m - .06) * 2.6), .9, dt);
    if (a.found) a.skyw = damp(a.skyw, 1, .5, dt);
    const hs = a.hy; a.hy = hs + hyAdd; Creatures.pose(a, a.bones); a.hy = hs;
  }
  const noseOf = a => M4.pt(a.bones.subarray(16, 32), ...VOICE(a).nose);
  // ---- ももんが：灯った木のちょうちんへ、木から木へ すべる ----
  function treeLife(a) {
    let l = null; for (const o of S.lamps) if (o.tree && o.lit && !o.held && (!l || o.litT > l.litT)) l = o; let t1 = l && l.tree;
    if (!l && a.stT > 6 && S.hush > .4) for (const o of S.lamps) if (o.lit && !o.held && o.litT > (a.seen || 0)) { // ちょうちんが無ければ、足もとに明かりが届いた木へ
      const t = World.props.reduce((b, p) => (p.kind[0] === 'f' || p.kind === 'bare') && p !== a.tree && Math.abs(p.x) < 11 && p.z > -14 && Math.hypot(p.x - o.x, p.z - o.z) < (b ? Math.hypot(b.x - o.x, b.z - o.z) : 3) ? p : b, null); if (t && Math.hypot(t.x - a.x, t.z - a.z) > 3.5) { l = o; t1 = t; } }
    if (!l) { if (a.lamp && !S.lamps.includes(a.lamp)) a.lamp = null; return; }
    if (t1 === a.tree) { a.lamp = l; return; } if (a.stT < 1.6 || !free() || S.phase === 'hush' || S.phase === 'thread' || S.phase === 'sleep') return;
    a.seen = S.t; const t0 = a.tree, far = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
    if (far(t0, t1) > 8.5) { const goal = t1, via = World.props.filter(p => (p.kind[0] === 'f' || p.kind === 'bare') && p !== t0 && Math.abs(p.x) < 11 && p.z > -14 && far(p, t0) < 8.5 && far(p, t0) > 2.5 && far(p, goal) < far(t0, goal) - 1.5).sort((p, q) => far(p, goal) - far(q, goal))[0]; if (via) t1 = via; } // 遠ければ、とちゅうの木で一度休む
    const H1 = treeH(t1), side = Math.abs(t1.x) > 9.5 ? -Math.sign(t1.x) : t0.x < t1.x ? -1 : 1, bare = t0.kind === 'bare', top = bare ? a.y + .10 : Math.max(a.y + .1, t0.y + treeH(t0) * .80), hw = .95 * t0.s * (1 - clamp((top - t0.y) / treeH(t0))) + .1;
    let f = clamp((l.gy + l.h - t1.y + .30) / H1, .30, .72); f = clamp(Math.min(f, (top - .45 - t1.y) / H1), .20, .72); const q = bough(t1, f, side), s = { ...q }; // すべるだけなので、出発の枝より低い所にしか着けない
    a.seat = s; a.lamp = l; a.tree = t1; const p = a.path = { glide: 1, from: t0, x0: a.x, y0: a.y, z0: a.z, x1: bare ? a.x : t0.x + (a.x < t0.x ? -1 : 1) * hw * .55, z1: bare ? a.z + .1 : t0.z + hw * .86 + .22, top, t: 0, climb: bare ? 1.0 : 1.2 + (top - a.y) * .8 }; p.n = Math.max(1, Math.round((top - a.y) / .34)); p.d = Math.max(1.8, fit(v => glideAt(p, s, v), 1.95)); a.perch = 0; setSt(a, 'walk'); a.sleepy = 0; ev('climb', 'micro');
  }
  const glideAt = (p, s, v) => { const u = sstep(0, 1, v); return [lerp(p.x1, s.x, u), lerp(p.top, s.y, u) - .42 * Math.sin(Math.PI * u) * (1 - u * .6) + .16 * Math.sin(Math.PI * clamp((v - .8) / .2)), lerp(p.z1, s.z, u)]; }; // はじめ沈み、着く前にふわりと起きる
  function glide(a, dt) {
    const p = a.path, s = a.seat, d0 = Math.atan2(s.x - p.x1, s.z - p.z1); p.t += dt;
    if (p.t < p.climb) { // 幹にむかって、とん、とん、と駆けのぼる。背中と、たれた尾が見える
      const w = Math.min(1, p.t / (p.climb - .55)) * p.n, k = Math.floor(w), u = Math.min(1, (k + sstep(.12, .72, w - k)) / p.n), up = p.t < p.climb - .55 && p.from.kind !== 'bare'; moveBy(a, [lerp(p.x0, p.x1, u), lerp(p.y0, p.top, u), lerp(p.z0, p.z1, u)], dt);
      a.th += angDiff(a.th, up ? Math.PI : d0) * Math.min(1, dt * (up ? 6 : 7)); a.clb = damp(a.clb || 0, up ? 1 : 0, 6, dt); a.wag = up ? .17 * Math.sin(Math.PI * w) : 0; a.fly = 0; return .25; }
    if (!p.go) { p.go = true; ev('glide', 'major'); Sound.glide(panOf(a.x), panOf(s.x), p.d); shed(p.from); }
    const v = Math.min(1, (p.t - p.climb) / p.d), left = moveBy(a, glideAt(p, s, v), dt); a.clb = 0; a.wag = 0;
    a.th += angDiff(a.th, d0) * Math.min(1, dt * 5); a.fly = sstep(0, .10, v) * sstep(1, .93, v); a.tilt = 1.18 * sstep(0, .10, v) * sstep(1, .90, v);
    if (v >= 1 && left < .05) { a.path = null; a.fly = 0; a.tilt = 0; a.perch = 1; setSt(a, 'rest'); shed(a.tree); arrive(a); } return 0;
  }
  // ---- 氷の下の魚：明かりのある所へ、影が寄ってくる ----
  function updFish(dt) {
    const P = World.pond, ice = S.lamps.filter(l => l.g > .3 && l.kind === 1 && World.pondR(l.x, l.z) < 1), want = ice.length ? Math.min(5, ice.length * 2 + 1) : 0; S.fishScare = Math.max(0, S.fishScare - dt * .34); const sc = sstep(.35, .8, S.fishScare); let seen = 0;
    S.fish.forEach((f, i) => {
      const l = i < want ? ice[i % ice.length] : null; f.ph += dt * f.dir * (.34 + .05 * i); let tx, tz; if (l) { const R = f.R + sc * 2.6; tx = l.x + Math.cos(f.ph) * R; tz = l.z + Math.sin(f.ph) * R * .8; } else { tx = P.x + Math.cos(f.ph * .4 + i) * P.rx * .72; tz = P.z + Math.sin(f.ph * .4 + i) * P.rz * .72; }
      const q = World.pondR(tx, tz); if (q > .82) { tx = P.x + (tx - P.x) * .82 / q; tz = P.z + (tz - P.z) * .82 / q; } // 岸に乗りあげない
      const dx = tx - f.x, dz = tz - f.z, D = Math.hypot(dx, dz); f.v = damp(f.v, Math.min(.42 + 1.5 * sc, D * (.9 + sc)), 2.2 + 3 * sc, dt); if (D > .02) f.th += angDiff(f.th, Math.atan2(dx, dz)) * Math.min(1, dt * (2.6 + 5 * sc)); f.x += Math.sin(f.th) * f.v * dt; f.z += Math.cos(f.th) * f.v * dt;
      const e = World.pondR(f.x, f.z); if (e > .88) { f.x = P.x + (f.x - P.x) * .88 / e; f.z = P.z + (f.z - P.z) * .88 / e; } f.a = damp(f.a, l ? 1 - .7 * sc : 0, .7 + sc, dt); if (f.a > .5 && l && D < 1.6) seen++;
    });
    if (!S.fishSeen && seen && free()) { S.fishSeen = true; ev('fish', 'major'); Sound.fish(panOf(P.x)); }
  }
  // ---- 遠くのふくろうの返事 ----
  function echo() {
    S.echoAt = 0; S.echoT = S.t; const o = S.animals.find(a => a.sp === 'owl'), p = { x: o.x > 0 ? -60 : 60, y: 9, z: -8 }; // 谷の外。ふくろうと反対がわの、山の向こう
    Sound.farOwl(o.x > 0 ? -.85 : .85); ev('echo', 'micro'); for (const a of S.animals) if (a.found && a.st === 'rest' && a.sleepy <= 1) { a.look = [p.x, p.y, p.z]; a.lookT = 4.4; a.hear = 4; a.hearAt = p; a.twitch = .5; } // 耳を立て、体ごと声の方へ
  }
  function step(a, dx, dz, D, dt, calm, d) { // 一歩ずつ。さわがしいと立ち止まる
    for (const p of World.props) { const ex = a.x - p.x, ez = a.z - p.z, r = Math.hypot(ex, ez), R = p.rad + .55 * d.scale; if (r < R && r > .01) { const k = (R - r) / R * 2.2, side = (ex * dz - ez * dx) > 0 ? 1 : -1; dx += ex / r * k + ez / r * side * k * .7; dz += ez / r * k - ex / r * side * k * .7; } }
    for (const o of S.animals) if (o !== a && o.found && !(o.y > World.ground(o.x, o.z) + .5)) { const ex = a.x - o.x, ez = a.z - o.z, r = Math.hypot(ex, ez), R = (WIDE[a.sp] + WIDE[o.sp]) * 1.25; if (r < R && r > .01) { const k = (R - r) / R * 2.4; dx += ex / r * k; dz += ez / r * k; } } // ほかの子をよける
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; a.froze = calm < .4 ? (a.froze || 0) + dt : 0; const go = calm < .4 ? (a.froze > 3 ? .45 : 0) : 1, turn = angDiff(a.th, Math.atan2(dx, dz)); a.th += clamp(turn, -1, 1) * Math.min(1, dt * 3.2);
    const v = Math.min(QUIET.maxWalk, d.speed * Math.min(1, D * 1.4 + .25)) * go * Math.max(.15, Math.cos(turn)) * (a.lamp && a.lamp.held ? 1.35 : 1); let k = v;
    if (d.hop) k = v * (Math.sin(a.walkPhase) > 0 ? 1.65 : .12); k = Math.min(k, QUIET.maxWalk);
    a.x += Math.sin(a.th) * k * dt; a.z += Math.cos(a.th) * k * dt; a.y = damp(a.y, World.ground(a.x, a.z), d.slide ? 4 : 14, dt);
    const pp = a.walkPhase; a.walkPhase += dt * go * (d.hop ? 5.6 : d.slide ? 4.2 : v / d.scale * (a.sp === 'deer' ? 4.6 : 7.5));
    // 足あと
    if (Math.floor(pp / Math.PI) !== Math.floor(a.walkPhase / Math.PI) && go) {
      const c = Math.cos(a.th), s = Math.sin(a.th), at = (rx, rz, r, kk, am) => stamp(a.x + (c * rx + s * rz) * d.scale, a.z + (-s * rx + c * rz) * d.scale, r, a.th, kk, am);
      if (d.hop) { if (Math.floor(a.walkPhase / Math.PI) % 2 === 0) { const q = d.scale; at(.15, .18, .15 * q, 2, .75); at(-.15, .18, .15 * q, 2, .75); at(.05, -.14, .09 * q, 1, .7); at(-.05, -.30, .09 * q, 1, .7); Sound.step(panOf(a.x), .8); } }
      else if (d.slide) at(0, -.3, .34, 0, .32); else { const o = Math.floor(a.walkPhase / Math.PI) % 2 ? 1 : -1; at(.085 * o, .25, .115, 1, .75); at(-.085 * o, -.32, .115, 1, .75); Sound.step(panOf(a.x), a.sp === 'deer' ? 1 : .7); }
    }
    return go;
  }
  function arrive(a) { ev('arrive', 'major', a.sp); a.lookT = 0; const mates = S.animals.filter(o => o !== a && o.found && o.lamp === a.lamp && o.st === 'rest'); if (mates.length) { const o = mates[0]; o.look = [a.x, a.y + .6, a.z]; o.lookT = 3; a.look = [o.x, o.y + .6, o.z]; a.lookT = 3; if (a.lamp) a.lamp.pulse = .8; ev('friends', 'micro', a.sp + '+' + o.sp); } Sound.animal(a.sp, panOf(a.x), .45); }
  function pickGaze(a) { // まなざしが、次の「なにか」を教える
    a.lookT = rnd.range(3, 6.5); a.tiltHead = rnd() < .3 ? rnd.range(-.16, .16) : 0; const hid = S.animals.filter(o => !o.found && o.sp !== 'kit' && !(o.sp === 'bird' && o.bi)); const r = rnd();
    if (hid.length && r < .5) { hid.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)); const h = hid[0]; a.look = [h.x, h.y + .5, h.z]; h.eyeT = Math.max(h.eyeT, 1.8); return; }
    if (S.dark && S.cov > .4 && r < .75) { a.look = [S.dark.x, World.ground(S.dark.x, S.dark.z), S.dark.z]; return; }
    if (S.phase === 'after' && r < .7) { a.look = [a.x * .4, 30, -60]; return; }
    if (r < .85 && a.lamp) a.look = [a.lamp.x, a.lamp.gy + .6, a.lamp.z]; else a.look = cam.eye.slice();
  }

  // ---- 毎フレーム ----
  function update(dt) {
    S.t += dt; S.phaseT += dt;
    // 指のさわがしさ → 静けさ
    for (const P of S.pointers.values()) {
      const v = P.v / dt; P.v = 0; P.sp = damp(P.sp || 0, v, 8, dt); if (P.sp > 1100) S.activity += dt * 1.4;
      if (P.mode === 'lamp' && P.fresh && !P.lamp.held && S.t - P.t > .38) lift(P);
      const l = P.lamp; if (l && l.held) { const g = rayGround(P.x, P.y); if (g) { l.tx = clamp(g.x, -14, 14); l.tz = clamp(g.z, -18, 5.4); } }
    }
    S.activity = Math.max(0, S.activity - dt * .62); S.activity = Math.min(S.activity, 2.6); S.hush = damp(S.hush, S.activity > 1.35 ? 0 : 1, S.activity > 1.35 ? 9 : 1.8, dt);
    updateLamps(dt); for (const a of S.animals) updAnimal(a, dt); updFish(dt); if (S.echoAt && S.t > S.echoAt) { if (S.phase === 'play' || S.phase === 'after') echo(); else S.echoAt = 0; } Sound.score(dt, S);
    S.covT = (S.covT || 0) - dt; if (S.covT < 0) { S.covT = .2; coverage(); }
    updateSky(dt); updateCrystals(dt); micro(dt);
    for (let i = S.puffs.length - 1; i >= 0; i--) { const p = S.puffs[i]; p.t += dt; if (p.t > p.life) { S.puffs.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - dt * .8; p.vy *= 1 - dt * .7; if (p.g) { p.vy -= p.g * dt; const g = World.ground(p.x, p.z) + .04; if (p.y < g) { p.y = g; p.vy = 0; p.vx *= .8; p.vz *= .8; } } }
    S.fade = damp(S.fade, S.fadeTo, S.fadeTo > .5 ? .9 : .55, dt); S.lift = damp(S.lift, S.liftTo, .32, dt); S.moon = damp(S.moon, 0, .8, dt); S.skyTouch.w = damp(S.skyTouch.w, 0, .9, dt);
    const fv = S.phase === 'hush' ? .06 : S.phase === 'thread' || (S.phase === 'after' && S.phaseT < 40) ? -.42 : S.phase === 'sleep' ? 1.7 : 1; S.fallV = damp(S.fallV, fv, .7, dt); S.fall += S.fallV * dt * .34;
    if (S.hint) { S.hint.t += dt; if (S.hint.t > 2.6) S.hint = null; }
    updateCam();
  }
  function updateLamps(dt) {
    S.kindleCd -= dt; const wait = l => l.st === 'ember' && ![...S.pointers.values()].some(p => p.lamp === l), next = S.first && S.lamps.includes(S.first) && wait(S.first) ? S.first : S.lamps.find(wait); if (next && S.kindleCd <= 0 && S.phase !== 'hush') { kindle(next); S.kindleCd = QUIET.kindleGap; }
    // 風のうた：左から右へ、明かりが順に そっと息をする
    S.waveT -= dt; const lit = S.lamps.filter(l => l.lit); if (S.waveT < 0 && lit.length >= 3 && (S.phase === 'play' || S.phase === 'after')) { S.waveX = -15; S.waveT = 30 + rnd() * 10; ev('wave', 'micro', lit.length); S.waveShed = 2; Sound.gust(); }
    const wx0 = S.waveX; if (S.waveX > -90) { S.waveX += dt * 3.6; if (S.waveX > 15) S.waveX = -99; }
    if (S.waveX > -90) { S.windEnd = S.t; // 地吹雪：明かりの上を通るときだけ、その色に見える
      S.smoke = (S.smoke || 0) + dt * 26; while (S.smoke > 1) { S.smoke--; const z = rnd.range(-15, 3.5), x = S.waveX + rnd.range(-1.4, .6), [m, w] = lightAt(x, z), c = w ? w.col : [0, 0, 0]; puff(x, World.ground(x, z) + rnd.range(.05, .28), z, 2.4, .03, rnd.range(-.1, .1), rnd.range(.32, .66), rnd.range(1.0, 1.7), [.16 + c[0] * m * .7, .20 + c[1] * m * .7, .30 + c[2] * m * .7], .24, 3, 0, 2.2); }
      for (const p of World.props) if (S.waveShed > 0 && p.kind[0] === 'f' && p.z > -13 && wx0 < p.x && S.waveX >= p.x && rnd() < .4) { S.waveShed--; shed(p); }
    }
    if (S.sing && (S.sing.t += dt) > 6.5) S.sing = null;
    for (const l of S.lamps) {
      l.t += dt; l.ember = damp(l.ember, 1, 3, dt); l.pulse = damp(l.pulse, 0, 1.1, dt);
      if (l.held) { const ox = l.x, oz = l.z; l.x = damp(l.x, l.tx, 7, dt); l.z = damp(l.z, l.tz, 7, dt); l.gy = World.ground(l.x, l.z); l.b = damp(l.b, 0, 6, dt); l.g = damp(l.g, .72, 2.6, dt); l.h = damp(l.h, 1.0, 5, dt); l.dirty = 3; const m = Math.hypot(l.x - ox, l.z - oz); l.tr = (l.tr || 0) + m; l.f = noteOf(l.z); l.kind = kindAt(l); l.col = l.col.map((c, i) => damp(c, COLS[l.kind][i], 3, dt)); if (l.tr > .24) { l.tr = 0; if (World.pondR(l.x, l.z) > 1) stamp(l.x, l.z, .17, 0, 0, .28); if (rnd() < .5) puff(l.x + rnd.range(-.1, .1), l.gy + .25, l.z, 0, .22, 0, .07, 2.6, l.col, .5, 0); } }
      else {
        if (l.settle) { l.x = damp(l.x, l.tx, 6, dt); l.z = damp(l.z, l.tz, 6, dt); l.dirty = 3; if (Math.hypot(l.x - l.tx, l.z - l.tz) < .01) l.settle = false; if (l.st !== 'ember') { const h = l.h; setKind(l); l.h = damp(h, l.h, 5, dt); } }
        if (l.st === 'kindle') { l.b = Math.min(1, l.b + dt / 1.7); l.g = damp(l.g, l.t > .5 ? 1 : l.g, 1.7, dt); if (l.t > 1.9 && l.g > .93) { l.st = 'lit'; } if (l.t > .9 && !l.lit) { l.lit = true; l.litT = S.t; if (l.kind === 1) sing(l); } }
        else if (l.st === 'lit') l.g = damp(l.g, 1, 2, dt);
      }
      if (S.waveX > -90 && wx0 < l.x && S.waveX >= l.x && l.lit) { l.pulse = Math.max(l.pulse, .55); Sound.sway(l.f, panOf(l.x), l.kind); }
      if (S.sing && l.kind === 1 && l.lit && l !== S.sing.from && !l.held) { const R = Math.hypot(l.x - S.sing.x, l.z - S.sing.z), a = S.sing.t * 1.25; if (a >= R && a - dt * 1.25 < R) { l.pulse = 1; ev('iceAnswer', 'micro'); } }
      l.puls = (l.puls || 0) + (l.pulse - (l.puls || 0)) * Math.min(1, dt * 5);
      if (S.phase === 'sleep' && !l.off && S.phaseT > .8 + (S.lamps.length - S.lamps.indexOf(l)) * .17) { l.off = true; Sound.out(panOf(l.x)); ev('lampSleep', 'micro'); for (const a of S.animals) if (a.found && a.lamp === l) a.sleepy = 2; }
      l.dim = damp(l.dim, S.phase === 'hush' ? .34 : l.off ? 0 : 1, S.phase === 'hush' ? 1.4 : 1.6, dt);
      l.I = l.g * l.dim * (1 + .035 * Math.sin(S.t * 2.1 + l.fl) + .025 * Math.sin(S.t * 3.7 + l.fl * 2) + .42 * l.puls + .07 * (S.hush - .5)); if (l.dirty > 0) l.dirty--;
    }
  }
  function coverage() {
    let n = 0, dk = null, dv = 9; const L = S.lamps.filter(l => l.lit && !l.held); for (const c of S.cells) { let s = 0; for (const l of L) s += win(Math.hypot(l.x - c.x, l.z - c.z), 4.9); c.l = s; if (s > .26) n++; else { const v = s + Math.hypot(c.x, c.z + 3) * .012; if (v < dv) { dv = v; dk = c; } } }
    S.cov = S.cells.length ? n / S.cells.length : 0; S.dark = dk; S.warmth = clamp(S.cov);
    if (S.lamps.length < MAXL - 2) S.fullAt = S.t; // 灯りを使い切ったら、かたよって集まっていても、待てば必ず山場に届く（約5）
    if (S.phase === 'play' && (S.cov >= .955 || (S.lamps.length >= MAXL - 2 && S.cov > .7 - (S.t - S.fullAt) * .012))) {
      // 全部灯っても、すぐには始めない。手を止めて待つと、みんなが出てきて空がひらく。さわがしいままでも、いずれ必ずひらく
      S.allLit = S.allLit || S.t; const w = S.t - S.allLit; if (S.lamps.some(l => l.st === 'ember' || (l.st === 'kindle' && l.t < 2.2)) && w < 60) return;
      if ((S.lamps.some(l => l.held) && w < 24) || !free()) return; if (S.hush < .75 && w < 16) return; if (S.animals.some(a => a.st === 'greet' || a.st === 'walk' || a.st === 'shadow') && w < 22) return;
      S.waveT = Math.max(S.waveT, 6); if (S.t - S.windEnd < 1.9) return; // 風が渡りきって、雪けむりが消えてから
      S.allLit = 0; S.phase = 'hush'; S.phaseT = 0; ev('hush'); Sound.hush();
    } else if (S.cov < .7) S.allLit = 0;
  }
  function updateSky(dt) {
    if (S.phase === 'hush' && S.phaseT > 3.4) { S.phase = 'thread'; S.phaseT = 0; S.liftTo = 1; const o = S.lamps.slice().sort((p, q) => p.order - q.order); S.thr = o; S.thrI = 0; S.thrT = 0; Sound.breathe(); }
    if (S.phase === 'thread') { S.thrT -= dt; while (S.thrI < S.thr.length && !S.lamps.includes(S.thr[S.thrI])) S.thrI++; if (S.thrT <= 0 && S.thrI < S.thr.length) { const l = S.thr[S.thrI++]; l.thread = 0; l.pulse = 1; S.thrT = clamp(9.5 / S.thr.length, .42, .95); ev('thread', 'major', S.thrI); Sound.thread(l.f, panOf(l.x), S.thrI / S.thr.length); } if (S.thrI >= S.thr.length && (S.phaseT > 30 || S.thr.every(l => l.thread > .8 || !S.lamps.includes(l)))) { /* 途中で重なって消えた灯りは待たない */ S.phase = 'after'; S.phaseT = 0; ev('aurora'); Sound.pad(true); } }
    for (const l of S.lamps) if (l.thread >= 0 && l.thread < 2) { l.thread += dt / 3.1; if (l.thread > .75) l.sky = damp(l.sky, 1, .8, dt); }
    const ws = S.lamps.reduce((s, l) => s + l.sky, 0) / Math.max(6, S.lamps.length); const pre = S.phase === 'play' ? sstep(.45, 1, S.cov) * .04 : 0;
    S.aur = damp(S.aur, S.phase === 'sleep' ? 0 : S.phase === 'thread' || S.phase === 'after' ? Math.min(1, ws * 1.15) : pre, S.phase === 'sleep' ? .6 : 1.2, dt);
    if (S.phase === 'after') { S.moonAsk = damp(S.moonAsk, S.phaseT > 22 ? 1 : 0, .4, dt); S.liftTo = S.phaseT > 14 ? .62 : 1; if (S.pointers.size === 0 && S.phaseT > 6) { S.auT = (S.auT || 0) - dt; if (S.auT < 0) { S.auT = 7.5; const l = rnd.pick(S.lamps); if (l) { const X = l.x * 2.9, i = clamp(Math.round((X / CX * .5 + .5) * (CN - 1)), 8, CN - 9); for (let k = -8; k <= 8; k++) cur.v[i + k] += Math.exp(-k * k / 14) * 5; } } } }
    if (S.phase === 'sleep') { S.moonAsk = damp(S.moonAsk, 0, 1, dt); if (S.phaseT > S.sleepEnd) S.fadeTo = 1; if (S.phaseT > S.sleepEnd + 4.4) { Sound.pad(false); newNight(S.night + 1, (S.seed * 48271 + 11) % 2147483647); S.fade = 1; S.fadeTo = 0; S.lift = 0; } }
    for (const k in S.constel) { const c = S.constel[k]; c.p = Math.min(1, c.p + dt / 5); }
    if (S.shoot) { S.shoot.t += dt / 1.9; if (S.shoot.t > 1) S.shoot = null; }
    updateCurtain(dt);
  }
  // オーロラの帯は、灯した明かりの場所を縫うように通る。はじめに灯した／よく触った／動物の集まった明かりほど強く引き寄せる。
  // 色は、見つけた動物が今いる場所と、灯ろうの種類から。
  const KINDSKY = [[.13, .32, .22], [.08, .30, .40], [.42, .16, .30]];
  function updateCurtain(dt) {
    const n = CN, A = S.animals.filter(a => a.skyw > .01 && a.sp !== 'kit' && !(a.bi > 0)), L = S.lamps.filter(l => l.sky > .01); 
    for (const l of L) { l.imp = (.35 + 2.2 / (1 + Math.max(0, S.lamps.indexOf(l)) * .55) + .55 * Math.min(4, l.touch || 0) + .45 * S.animals.filter(a => a.found && a.lamp === l).length) * l.sky; }
    for (let i = 0; i < n; i++) {
      const X = (i / (n - 1) * 2 - 1) * CX; let w = .02, s = 52 * .02, am = 0, cw = .22, r = .10 * cw, g = .34 * cw, b = .24 * cw;
      for (const l of L) { const dx = X - l.x * 2.9, q = Math.exp(-dx * dx / 60) * l.imp, q2 = q * q; w += q2; s += q2 * (30 + (4.5 - l.z) * 2.0); am += Math.exp(-dx * dx / 90) * (.30 + .42 * l.imp) * (.75 + .5 * (l.puls || 0)); const c = KINDSKY[l.kind], k = q * (l.kind ? .55 : .16); cw += k; r += c[0] * k; g += c[1] * k; b += c[2] * k; }
      for (const a of A) { const q = Math.exp(-((X - a.x * 2.9) ** 2) / 70) * a.skyw * 1.1, t = VOICE(a).tone[0]; cw += q; r += t[0] * .52 * q; g += t[1] * .52 * q; b += t[2] * .52 * q; }
      const k = dt ? Math.min(1, dt * 1.2) : 1; cur.S[i] += (s / w - cur.S[i]) * k; cur.A[i] += ((.20 * Math.min(1, L.length / 5) + .95 * (1 - Math.exp(-am * .62))) - cur.A[i]) * k;
      r /= cw; g /= cw; b /= cw; { const m = (r + g + b) / 3, e = 1.6; r = Math.max(.02, m + (r - m) * e); g = Math.max(.02, m + (g - m) * e); b = Math.max(.02, m + (b - m) * e); } cur.C[i * 3] += (r - cur.C[i * 3]) * k; cur.C[i * 3 + 1] += (g - cur.C[i * 3 + 1]) * k; cur.C[i * 3 + 2] += (b - cur.C[i * 3 + 2]) * k;
    }
    for (let p = 0; p < 2; p++) { let q = cur.S[0]; for (let i = 1; i < n - 1; i++) { const o = cur.S[i]; cur.S[i] = o * .8 + (q + cur.S[i + 1]) * .1; q = o; } } // 折れをやわらげる
    const d = cur.d, v = cur.v; for (let i = 0; i < n; i++) { const a = d[Math.max(0, i - 1)], b = d[Math.min(n - 1, i + 1)]; v[i] += ((a + b - 2 * d[i]) * 26 - d[i] * .55) * dt; } for (let i = 0; i < n; i++) { v[i] *= 1 - Math.min(1, dt * .75); v[i] = clamp(v[i], -14, 14); d[i] += v[i] * dt; d[i] = clamp(d[i], -11, 11); }
    const T = cur.tex; for (let i = 0; i < n; i++) { T[i * 4] = cur.S[i]; T[i * 4 + 1] = Math.max(cur.A[i], S.phase === 'play' ? .8 : 0); T[i * 4 + 2] = d[i]; T[i * 4 + 3] = Math.min(1.5, Math.abs(v[i]) * .12); const j = (n + i) * 4; T[j] = cur.C[i * 3]; T[j + 1] = cur.C[i * 3 + 1]; T[j + 2] = cur.C[i * 3 + 2]; T[j + 3] = 1; }
  }
  function updateCrystals(dt) { // 結晶は、明かりのそばにだけ見えてくる
    const lit = S.lamps.filter(l => l.lit && !l.held); const want = S.phase === 'play' || S.phase === 'after' ? Math.min(9, Math.max(0, lit.length - 1)) : 0; const on = S.crystals.filter(c => c.st === 'fall').length; S.cryT = (S.cryT || 0) - dt;
    if (on < want && S.cryT < 0) { const c = S.crystals.find(c => c.st === 'off'), l = rnd.pick(lit); if (c && l) { S.cryT = 1.6 + rnd() * 1.4; const a = rnd() * TAU, r = rnd.range(.5, 1.9); Object.assign(c, { st: 'fall', t: 0, a: 0, x: l.x + Math.cos(a) * r, z: l.z + Math.sin(a) * r * .7 + .3, y: World.ground(l.x, l.z) + rnd.range(2.1, 3.2), s: rnd.range(.17, .25), r: rnd() * TAU, spin: rnd.range(-.35, .35), v: Math.floor(rnd() * 8), ph: rnd() * 9, to: null }); if (!S.crySeen) { S.crySeen = true; ev('crystalSeen', 'major'); } } }
    S.noseT -= dt; if (S.noseT < 0 && lit.length && (S.phase === 'play' || S.phase === 'after')) { // ときどき一粒が、休んでいる動物の鼻先へ
      const A = S.animals.filter(a => a.found && a.st === 'rest' && a.sleepy <= 1 && a.react <= 0 && a.pet <= 0 && a.light > .16 && !(a.sp === 'bear' && a.mound > 0)), c = S.crystals.find(c => c.st === 'off'); S.noseT = 3; if (A.length && c) { S.noseT = 15 + rnd() * 6; const a = rnd.pick(A), n = noseOf(a); Object.assign(c, { st: 'fall', t: 0, a: 0, x: n[0], z: n[2], y: n[1] + 1.35, s: .105, r: rnd() * TAU, spin: .25, v: Math.floor(rnd() * 8), ph: 0, to: a }); } }
    for (const c of S.crystals) {
      if (c.st === 'fall' && c.to) { const a = c.to; if (a.st !== 'rest' || a.react > 0 || a.pet > 0) c.to = null; else { const n = noseOf(a); c.t += dt; c.x = damp(c.x, n[0], 3, dt); c.z = damp(c.z, n[2] + .05, 3, dt); c.y -= dt * .24; c.r += c.spin * dt; c.a = damp(c.a, sstep(0, 1, c.t), 2.5, dt); a.look = [c.x, c.y, c.z + .3]; a.lookT = Math.max(a.lookT, .5); if (c.y <= n[1] + .06) { c.st = 'nose'; c.on = a; c.to = null; a.sz = 2.0; a.szGo = false; ev('nose', 'micro', a.sp); } continue; } }
      if (c.st === 'nose') { const a = c.on, n = noseOf(a); c.x = n[0]; c.y = n[1] + .055; c.z = n[2] + .05; c.a = damp(c.a, .9, 5, dt); c.s = damp(c.s, .062, 4, dt); if (a.szGo || a.sz <= 0 || a.st !== 'rest') { const f = a.th + a.hy; c.st = 'blow'; c.t = 0; c.vx = Math.sin(f) * 1.1; c.vz = Math.cos(f) * 1.1; c.vy = .7; } continue; }
      if (c.st === 'blow') { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vx *= 1 - 1.6 * dt; c.vz *= 1 - 1.6 * dt; c.vy -= .9 * dt; c.r += dt * 3; c.a = .9 * sstep(1.3, .4, c.t); if (c.t > 1.3) { c.st = 'off'; c.a = 0; } continue; }
      c.t += dt; if (c.st === 'fall') { const up = S.fallV; c.y -= dt * .20 * up; c.x += Math.sin(c.t * .7 + c.ph) * .10 * dt; c.r += c.spin * dt; const g = World.ground(c.x, c.z), lv = clamp(lightAt(c.x, c.z)[0] * 2.2, .0, 1); c.a = damp(c.a, sstep(0, 1.5, c.t) * sstep(.12, .7, c.y - g) * lv * sstep(5.5, 4.2, c.y - g), 2.5, dt); if (c.y < g + .1 || c.y > g + 6) c.st = 'off'; }
      else if (c.st === 'caught') { c.r += dt * .28; if (c.t > 4.6) { c.st = 'off'; c.a = 0; S.starList.push(c.star); } }
    }
  }
  // 何も起きない時間が長くなりすぎないように、小さな変化をひとつだけ
  function micro(dt) {
    if (S.phase !== 'play' && S.phase !== 'after') return; if (S.t - S.lastEvent < QUIET.microAfter) return;
    const idle = S.t - S.lastInput, hid = S.animals.filter(a => !a.found && a.sp !== 'kit' && !(a.bi > 0)), fnd = S.animals.filter(a => a.found && a.st === 'rest'), o = [];
    if (S.lamps.length === 0) { S.idleN = (S.idleN || 0) + 1; if (S.idleN % 3 !== 0) { S.hint = { ...hintSpot(), t: 0, big: 1.7 }; ev('hint', 'micro'); return; } const h = rnd.pick(hid.filter(a => a.sp !== 'bear')); h.eyeT = 2.4; h.blinkT = 1.2; ev('eyes', 'micro'); return; }
    if (hid.length) o.push(['eyes', 4]); if (fnd.length) o.push(['twitch', 2.4]); o.push(['shed', 1.1]); if (S.t - (S.shootT || 0) > 45) o.push(['star', .9]); if (S.phase === 'play' && S.dark && (idle > 7 || S.cov > .6)) o.push(['dark', 4]); if (S.lamps.length) o.push(['flick', .8]); const iceL = S.lamps.filter(l => l.kind === 1 && l.lit && !l.held); if (iceL.length) o.push(['ice', .9]); if (S.t - S.echoT > 40 && S.animals.some(a => a.sp === 'owl' && a.found)) o.push(['echo', 1]);
    let r = rnd() * o.reduce((s, q) => s + q[1], 0), k = o[0][0]; for (const q of o) { r -= q[1]; if (r <= 0) { k = q[0]; break; } } if (k === S.lastMicro && o.length > 1) k = o.find(q => q[0] !== k)[0]; S.lastMicro = k;
    if (k === 'eyes') { hid.sort((a, b) => b.light - a.light || Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); const h = rnd() < .6 ? hid[0] : rnd.pick(hid); if (h.sp === 'bear') { h.puffT = 0; for (let i = 0; i < 3; i++) puff(h.x + .2 * World.flip, h.y + 1.1, h.z + 1.3, .05, .25, .1, .22, 2.6, [.42, .47, .58], .16, 1); } else { h.eyeT = 2.4; h.blinkT = 1.2; } }
    else if (k === 'twitch') { const a = rnd.pick(fnd); a.twitch = 1; a.lookT = 0; } else if (k === 'shed') { const p = rnd.pick(World.props.filter(p => p.kind[0] === 'f' && p.z > -13)); if (p) shed(p); }
    else if (k === 'star') { S.shootT = S.t; S.shoot = { t: 0, az: rnd.range(-.35, .35), el: rnd.range(.13, .19), d: rnd() < .5 ? -1 : 1 }; } else if (k === 'dark') S.hint = { x: S.dark.x, z: S.dark.z, t: 0 }; else if (k === 'flick') rnd.pick(S.lamps).pulse = .5; else if (k === 'ice') { S.sing = null; sing(rnd.pick(iceL)); return; } else if (k === 'echo') { echo(); return; }
    ev(k, 'micro');
  }
  function hintSpot() { const c = S.cells.filter(c => Math.abs(c.sx - cam.w / 2) < cam.w * .2 && c.sy > cam.h * .58 && c.sy < cam.h * .84 && !World.props.some(p => Math.hypot(p.x - c.x, p.z - c.z) < p.rad + 1.5)); return c.length ? rnd.pick(c) : { x: 0, z: 0 }; }

  // ---- 指の外から見える状態（検証用） ----
  function state() {
    return { t: +S.t.toFixed(2), phase: S.phase, night: S.night, lamps: S.lamps.length, lit: S.lamps.filter(l => l.lit).length, kinds: [0, 1, 2].map(k => S.lamps.filter(l => l.kind === k).length), cov: +S.cov.toFixed(3), found: S.animals.filter(a => a.found).map(a => a.sp), shadows: S.animals.filter(a => a.shadowSeen && !a.found).map(a => a.sp), stars: S.stars, hush: +S.hush.toFixed(2), aur: +S.aur.toFixed(2), prints: S.stamps.length, fish: S.fish.filter(f => f.a > .5).length, caps: S.animals.filter(a => a.cap > .5).length, count: S.count };
  }
  return Object.assign(S, { bough, noseOf, treeH, newNight, resize, update, down, move, up, proj, rayGround, skyProj, moonPos, dirOf, state, updateCam, lightAt, LAMP_S, CX, CN });
})();
