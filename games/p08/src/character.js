// People: procedural walking and gestures on a 17-bone rig, one draw call each. See character_rig / _moves / _mat.
import * as THREE from 'three';
import { U } from './shared.js';
import { Rig } from './character_rig.js';
import { charMaterials, addTangents } from './character_mat.js';
import { MOVES, NP, HP, HR, SP, CH, NK, HD, AL, AR, FL, FR, arm, carry, cradle, clamp, ss } from './character_moves.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), TAU = Math.PI * 2, UP = V(0, 1, 0);
const wrap = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _p1 = V(), _p2 = V(), _q = Q(), _q2 = Q(), _eu = new THREE.Euler(0, 0, 0, 'YXZ'), _box = new THREE.Box3(), _mat = new THREE.Matrix4(), _fr = new THREE.Frustum(), _sph = new THREE.Sphere();

const STYLES = {
  princess: { tempo: 1, amp: .85, stoop: -.02, swing: .62, bounce: .9, width: .72, armOut: .30, bend: .06, turn: 7.5, hop: .8, knee: .012, cad: 1.0, variants: ['hang', 'clasp', 'hang'], sway: 1 },
  adult: { tempo: 1, amp: 1, stoop: .02, swing: 1, bounce: 1, width: 1, armOut: .20, bend: .05, turn: 7, hop: .7, knee: .015, cad: 1, variants: ['hang', 'hip', 'clasp'], sway: 1 },
  sturdy: { tempo: .88, amp: 1, stoop: .03, swing: 1.05, bounce: .9, width: 1.2, armOut: .30, bend: .09, turn: 5.5, hop: .55, knee: .02, cad: .92, variants: ['hang', 'hip', 'hang'], sway: 1.2 },
  elder: { tempo: .62, amp: .62, stoop: .20, swing: .5, bounce: .55, width: 1.05, armOut: .20, bend: .12, turn: 3.6, hop: .22, knee: .05, cad: .95, variants: ['clasp', 'hang', 'back'], sway: .8 },
  young: null, child: { tempo: 1.22, amp: 1.2, stoop: 0, swing: 1.25, bounce: 1.7, width: .95, armOut: .24, bend: .06, turn: 10, hop: 1.6, knee: .015, cad: 1.12, variants: ['hang', 'back', 'hang'], sway: 1.5 },
};
STYLES.young = { ...STYLES.adult, tempo: 1.08, amp: 1.05, swing: 1.1, hop: .85, variants: ['hang', 'hang', 'hip', 'clasp'] }; STYLES.old = STYLES.elder; STYLES.heavy = STYLES.sturdy;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let serial = 1;

export function createCharacter(ctx, pack, meshName, opts = {}) {
  const src = pack.get(meshName), geo = src.geometry, spec = src.extra?.bones || pack.meta?.bones || pack.meta?.characters?.[meshName]?.bones, style0 = opts.style || src.extra?.style || (meshName === 'princess' ? 'princess' : 'adult');
  const st = { ...STYLES[typeof style0 === 'string' ? style0 : style0.base || 'adult'] || STYLES.adult, ...(typeof style0 === 'object' ? style0 : {}) }, rnd = mulberry((opts.seed ?? serial++) * 7919 + 13);
  const rig = new Rig(spec), I = rig.i, X = rig.X, LL = rig.legLen, AA = rig.armLen, legs = [rig.limbs.legL, rig.limbs.legR], arms = [rig.limbs.armL, rig.limbs.armR];
  const hipR = rig.rest[I.legL]; addTangents(geo, hipR.y, hipR.z); const { main, depth, u } = charMaterials(); u.uHipR.value.set(hipR.y, hipR.z); u.uSkirt.value = geo.userData.skirt; { const a = geo.getAttribute('aX'); let m = 0; for (let i = 0; i < a.count; i++) m = Math.max(m, a.getW(i)); u.uAO.value = m > .5 ? 1 : 0; } if (opts.fill != null) u.uRim.value = opts.fill;
  const root = new THREE.Group(); root.name = meshName; const mesh = new THREE.SkinnedMesh(geo, main); mesh.name = meshName; mesh.bindMode = THREE.DetachedBindMode; mesh.bind(rig.skeleton, new THREE.Matrix4()); mesh.userData.depthMaterial = depth; mesh.userData.character = true;
  geo.computeBoundingBox(); const height = geo.boundingBox.max.y; mesh.boundingSphere = new THREE.Sphere(V(0, height * .5, 0), height * .72); mesh.boundingBox = new THREE.Box3(V(-.7, -.1, -.7), V(.7, height + .15, .7)); mesh.computeBoundingSphere = () => {}; mesh.computeBoundingBox = () => {}; root.add(mesh);
  // taps: a generous capsule instead of thousands of skinned triangles
  mesh.raycast = (rc, hits) => { if (!root.visible) return; root.getWorldPosition(_p1); _p2.copy(_p1); _p1.y += .18; _p2.y += height * .92; const d2 = rc.ray.distanceSqToSegment(_p1, _p2, _a, _b), r = .26 + height * .05; if (d2 > r * r) return; const d = rc.ray.origin.distanceTo(_a) - r * .5; if (d >= rc.near && d <= rc.far) hits.push({ distance: d, point: _b.clone(), object: mesh }); };
  const published = [I.hips, I.head, I.handL, I.handR];
  ctx.casters?.push(mesh); if (ctx.scene && opts.add !== false) ctx.scene.add(root);
  // hand length and grip from the actual vertices
  const hand = { len: .1, th: .02 }; { const P = geo.getAttribute('position'), SI = geo.getAttribute('skinIndex'), SW = geo.getAttribute('skinWeight'), l = arms[0], w = rig.rest[I.handL]; let m = 0, tmin = 1, tmax = -1; for (let i = 0; i < P.count; i++) for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === I.handL && SW.getComponent(i, k) > .8) { _a.fromBufferAttribute(P, i).sub(w); m = Math.max(m, _a.dot(l.f0)); const t = _a.dot(l.palm); tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); } if (m > .02) { hand.len = m; hand.th = Math.max(0, tmax); } }

  const pose = new Float32Array(NP), layer = { P: new Float32Array(NP), wL: 0, wR: 0, wF: 0 }, tmpP = new Float32Array(NP);
  const c = { st, LL, sh: Math.abs(rig.rest[I.armL].x) / AA, heldHW: .1 / AA, heldD: .1, handLen: hand.len / AA, holding: false, busyR: false, lanternObj: null, seat: opts.seat ?? .40, seatPad: height * .06, hipsY: rig.rest[I.hips].y, tilt: 0 };
  const pos = V(), prev = V(), vel = V(), acc = V(), lvel = V(); let started = false, yaw = 0, yawT = 0, yawV = 0, yawRate = 0, forced = null, spd = 0, visY = 0, walk = 0, phase = 0, bodyS = rnd() * 10, slope = 0;
  const feet = legs.map((l, i) => ({ l, w: V(), from: V(), yaw: 0, fy: 0, s: -1, dur: .4, pitch: 0, side: l.mx, seen: false, i })); const ankle = [V(), V()];
  const actions = []; let holdW = 0, holdObj = null, holdMode = 'both', smile = opts.smile ?? .25, smileV = smile, blink = 0, blinkT = 1 + rnd() * 3, blinkN = 0, blinkP = -1, mask = 0, look = null;
  const orn = new Float32Array(8); let shiftX = 0, shiftT = 0, shiftV = 0, nextShift = 1 + rnd() * 3, variant = st.variants[0]; const vw = { hang: 1, clasp: 0, hip: 0, back: 0 };
  const lk = { yaw: 0, pitch: 0, yT: 0, pT: 0, next: rnd() * 2, w: 0, gx: 0, gy: 0, sx: 0, sy: 0, sacc: 0 }; let drop = 0, hopY = 0, frame = Math.floor(rnd() * 4);
  const sway = [{ w: 6.2, z: .30, d: .055, o: V(), v: V() }, { w: 4.8, z: .34, d: .085, o: V(), v: V() }, { w: 8.6, z: .30, d: .040, o: V(), v: V() }], tw = sway.map(() => ({ a: 0, v: 0 }));
  const lan = { obj: null, bob: V(), v: V(), piv: V(), pp: V(), len: .2, ring: 0, yaw: 0, off: V(), init: false }, held = { obj: null, t: 1, m0: V(), q0: Q(), off: V(), half: V(.1, .1, .1) };
  const gripL = V(), gripR = V(); const fire = f => { try { f && f(); } catch (e) { console.error(e); } };

  const ground = (x, z, fb) => { if (opts.ground) { const y = opts.ground(x, z); if (Number.isFinite(y)) return y; } return fb; };
  function neutral(f, out) { const x = f.l.foot.x * st.width * .98, s = Math.sin(yaw), k = Math.cos(yaw); out.set(pos.x + x * k, 0, pos.z - x * s); return out; }
  function resetFeet() { for (const f of feet) { neutral(f, f.w); f.w.y = ground(f.w.x, f.w.z, pos.y); f.s = -1; f.pitch = 0; f.fy = 0; f.yaw = yaw; } visY = pos.y; vel.set(0, 0, 0); acc.set(0, 0, 0); prev.copy(pos); for (const s of sway) { s.o.set(0, 0, 0); s.v.set(0, 0, 0); } lan.init = false; phase = 0; walk = 0; }

  // ---------------------------------------------------------------- walking: feet stay where they were planted (world space)
  function locomotion(dt) {
    const v = Math.hypot(vel.x, vel.z), moving = v > .07 || Math.abs(forced || 0) > .07, sp = v > .07 ? v : Math.abs(forced || 0); spd = damp(spd, moving ? sp : 0, 12, dt); walk = damp(walk, moving ? 1 : 0, moving ? 9 : 6, dt);
    const nv = sp / Math.sqrt(9.81 * LL), hz = moving ? clamp((.62 + 1.05 * Math.pow(nv, .8)) * st.cad * .78 / Math.sqrt(LL), .5, 3) : 0, duty = clamp(.66 - .16 * nv, .46, .66); c.hz = hz;
    if (moving && !c.moving) { neutral(feet[0], _a); const d0 = (feet[0].w.x - _a.x) * vel.x + (feet[0].w.z - _a.z) * vel.z; neutral(feet[1], _a); const d1 = (feet[1].w.x - _a.x) * vel.x + (feet[1].w.z - _a.z) * vel.z; phase = d0 <= d1 ? duty - .01 : duty + .49; } c.moving = moving;
    const p0 = phase; if (moving) phase = (phase + hz * dt) % 1;
    let anySwing = feet[0].s >= 0 || feet[1].s >= 0;
    for (const f of feet) {
      const ph = (phase + f.i * .5) % 1, pp = (p0 + f.i * .5) % 1, half = duty / Math.max(hz, .1) * .5; neutral(f, _a); f.ph = ph;
      if (f.s < 0) {
        if (moving) { const crossed = pp < duty ? (ph >= duty || ph < pp) : false; const over = Math.hypot(f.w.x - _a.x, f.w.z - _a.z) > LL * .62; if ((crossed || (over && !anySwing))) { f.s = 0; f.dur = Math.max(.12, (1 - duty) / hz); f.from.copy(f.w); f.y0 = f.yaw; anySwing = true; } }
        else { const e = Math.hypot(f.w.x - _a.x, f.w.z - _a.z), ey = Math.abs(wrap(f.yaw - yaw)); if (!anySwing && (e > LL * .055 || ey > .30)) { f.s = 0; f.dur = clamp(.34 / Math.sqrt(st.tempo), .25, .5) * clamp(.7 + e / LL, .8, 1.2); f.from.copy(f.w); f.y0 = f.yaw; anySwing = true; } }
      }
      let lift = 0, tp = 0; if (f.s >= 0) {
        f.s += dt / f.dur; const s = Math.min(f.s, 1), tr = moving ? (1 - s) * f.dur + half * .96 : (1 - s) * f.dur * .5; _a.x += vel.x * tr; _a.z += vel.z * tr; if (forced && v < .07) { const k = forced * half * .96 * Math.cos(0); _a.x += Math.sin(yaw) * k; _a.z += Math.cos(yaw) * k; }
        const e = s * s * (3 - 2 * s), gy = ground(_a.x, _a.z, pos.y + slope * ((_a.x - pos.x) * vel.x + (_a.z - pos.z) * vel.z) / Math.max(v, .1)); f.w.x = f.from.x + (_a.x - f.from.x) * e; f.w.z = f.from.z + (_a.z - f.from.z) * e;
        const up = Math.max(0, gy - f.from.y), dn = Math.max(0, f.from.y - gy); f.w.y = f.from.y + (gy - f.from.y) * (gy > f.from.y ? ss(s, 0, .55) : ss(s, .45, 1)); lift = (Math.sin(Math.PI * Math.min(1, s * 1.08)) * (.045 + .05 * Math.min(1, nv * 1.6)) * st.bounce + up * .35 * Math.sin(Math.PI * s) + dn * .2 * Math.sin(Math.PI * s)) * LL * (moving ? 1 : .8);
        f.yaw = f.y0 + wrap(yaw - f.y0) * e; tp = moving ? (.62 * (1 - ss(s, 0, .55)) - .30 * ss(s, .5, .92)) * clamp(nv * 2.1) : .18 * (1 - s); if (f.s >= 1) { f.s = -1; f.w.y = gy; } f.pitch = damp(f.pitch, tp, 30, dt);
      } else { const late = moving ? ss(ph, duty - .26, duty + .02) * (ph < duty + .02 ? 1 : 0) : 0; tp = late * .72 * clamp(nv * 2.1); f.pitch = damp(f.pitch, tp, 26, dt); }
      f.fy = lift;
    }
  }
  // ---------------------------------------------------------------- base pose = idle (breath, weight shift) + walk
  function basePose(dt) {
    const P = pose; P.fill(0); const w = walk, iw = 1 - w, nv = clamp(spd / Math.sqrt(9.81 * LL), 0, .8), a = clamp(nv * 2.0, 0, 1) * w, ph = phase * TAU, A = st.amp;
    bodyS += dt * st.tempo; const br = Math.sin(bodyS * 1.55), br2 = Math.sin(bodyS * 1.55 - .7);
    nextShift -= dt * st.tempo; if (nextShift < 0) { nextShift = 3.5 + rnd() * 5; const r = rnd(); shiftT = r < .4 ? 1 : r < .8 ? -1 : .1; if (rnd() < .5) variant = st.variants[Math.floor(rnd() * st.variants.length)]; } if (w > .5) shiftT = 0;
    { const k = 9 * st.tempo; shiftV += ((shiftT - shiftX) * k - shiftV * 2 * Math.sqrt(k)) * dt; shiftX += shiftV * dt; } const sx = shiftX * iw * st.sway;
    // hips
    P[HP] = sx * .050 + .035 * Math.cos(ph - TAU * .30) * a * st.width; P[HP + 1] = -st.knee - .010 * Math.abs(sx) - .020 * a - .022 * Math.cos(2 * (ph - TAU * .06)) * a * st.bounce; P[HP + 2] = .01 * a;
    P[HR] = .02 * a + .3 * st.stoop; P[HR + 1] = -.15 * Math.cos(ph) * a * A - .05 * sx; P[HR + 2] = .055 * Math.cos(ph - TAU * .30) * a * A + .050 * sx;
    // torso: counter-rotation, lean into speed and turns
    const fw = lvel.z > 0 ? 1 : 0, lean = (.03 + .06 * nv) * w * fw + clamp(lacc.z * .012, -.05, .06), bank = clamp(yawRate * spd * .018, -.07, .07); P[SP] = lean * .6 + st.stoop * .55 + .006 * br; P[CH] = lean * .4 + st.stoop * .75 - .016 * br; P[SP + 1] = .10 * Math.cos(ph) * a * A; P[CH + 1] = .13 * Math.cos(ph) * a * A + .04 * sx;
    P[SP + 2] = -.6 * P[HR + 2] + bank * .5; P[CH + 2] = -.55 * P[HR + 2] + bank * .5; P[NK] = -st.stoop * .5 + .008 * br2; P[HD] = -(P[SP] + P[CH] + P[HR] + P[NK]) * .85 + .01 * br2 + .02 * Math.cos(2 * (ph - .9)) * a; P[HD + 1] = -(P[HR + 1] + P[SP + 1] + P[CH + 1]) * .8; P[HD + 2] = -(P[HR + 2] + P[SP + 2] + P[CH + 2]) * .6 - .03 * sx;
    // arms: hanging, with idle variants, swinging opposite to the legs
    for (const k in vw) vw[k] = damp(vw[k], (w < .4 ? variant : 'hang') === k ? 1 : 0, 3.2 * st.tempo, dt);
    for (let i = 0; i < 2; i++) {
      const s = i ? AR : AL, m = i ? -1 : 1, sw = -Math.cos(ph + (i ? Math.PI : 0) - .25) * a * st.swing, o = st.armOut, lift = .012 * br;
      const hz = .09 + .55 * sw, D = 1 + c.handLen * .5 - st.bend * (.55 + .5 * Math.max(0, sw)), ox = o + .02 * br2 - .05 * Math.abs(sw), hy = -Math.sqrt(Math.max(.2, D * D - ox * ox - hz * hz)); arm(P, s, ox, hy, hz, .42, -.1, -1, -1, .1, .15, .14 - .10 * sw, 0, lift);
      const T = tmpP, mix = k => { for (let j = 0; j < 12; j++) P[s + j] += (T[s + j] - P[s + j]) * k; };
      if (vw.clasp > .002) { arm(T, s, -c.sh + .03 + (i ? .01 : 0), -.80 + .02 * br + (i ? .03 : 0), .42 - (i ? 0 : .03), .9, -.1, -.45, -.5, .15, -1, .22, .1, lift); mix(ss(vw.clasp, 0, 1)); }
      if (vw.back > .002) { arm(T, s, -c.sh + .02, -.86, -.40 - (i ? .04 : 0), .9, .1, -.5, 0, -.1, -1, .1, 0, lift); mix(ss(vw.back, 0, 1)); }
      if (vw.hip > .002 && i === (shiftX > 0 ? 0 : 1)) { arm(T, s, .10, -.62, .10, 1, .1, -.55, -1, 0, .1, .5, 0, lift + .02); mix(ss(vw.hip, 0, 1)); }
    }
    if (c.lanternObj) { const sw = Math.cos(ph - .25) * a * st.swing; arm(P, AR, .40, -.86 + .012 * br, .46 + .08 * sw, .75, -.45, -.8, -1, .05, .1, .08, 0, .01 * br); }
  }
  function addLayer(o, w) { const P = o.P; for (let i = 0; i < 18; i++) pose[i] += P[i] * w; const wl = o.wL * w, wr = o.wR * w; for (let i = 0; i < 12; i++) { pose[AL + i] += (P[AL + i] - pose[AL + i]) * wl; pose[AR + i] += (P[AR + i] - pose[AR + i]) * wr; } }
  const clearLayer = () => { layer.P.fill(0); layer.wL = layer.wR = layer.wF = 0; };
  const lacc = V(), footW = { w: 0, P: new Float32Array(8) };

  function layers(dt) {
    footW.w = 0; footW.P.fill(0); c.tilt = 0;
    holdW = damp(holdW, holdObj ? 1 : 0, 8, dt); if (holdW > .003) { clearLayer(); if (holdMode === 'both' && !c.lanternObj) { layer.wL = layer.wR = 1; carry(layer.P, c, -.50, .62); } else { const s = holdMode === 'R' && !c.lanternObj ? AR : AL; layer[s === AL ? 'wL' : 'wR'] = 1; cradle(layer.P, s, c); } layer.P[CH] = -.03; addLayer(layer, holdW); }
    let two = 0; for (let i = actions.length - 1; i >= 0; i--) { const a = actions[i]; a.t += dt * (a.m.loop ? 1 : .35 + .65 * st.tempo) * a.rate; if (a.m.hand && !a.handed && a.t >= a.m.hand) { a.handed = true; const ob = holdObj; if (a.name === 'give' && a.o.to && ob) a.o.to.hold(ob, a.o.toMode || 'both'); else if (a.name === 'give' && a.o.release !== false && ob && a.o.to === undefined && a.o.onHand) { /* the game moves it in onHand */ } fire(() => a.o.onHand?.(ob)); }
      const end = !a.m.loop && a.t >= a.m.dur; if (end && !a.done) { a.done = true; a.out = true; fire(a.o.onDone); } a.w = clamp(a.w + (a.out ? -dt * 2.8 : dt * 3.4) * Math.sqrt(st.tempo)); if (a.out && a.w <= 0) actions.splice(actions.indexOf(a), 1); }
    for (const a of actions) { clearLayer(); a.m.f(Math.min(a.t, a.m.dur ?? 1e9), c, layer); const w = ss(a.w, 0, 1); addLayer(layer, w); if (a.name === 'give' || a.name === 'receive' || a.name === 'pour' && 0) two = Math.max(two, w * layer.wR); if (layer.wF > 0) { const k = a.name === 'sit' ? w : w; for (let j = 0; j < 8; j++) footW.P[j] += (layer.P[FL + j] - footW.P[j]) * k; footW.w = Math.max(footW.w, k); } }
    lan.ring = damp(lan.ring, two > .15 ? 1 : 0, 9, dt);
  }
  // ---------------------------------------------------------------- head and eyes
  function looking(dt) {
    let ty = 0, tp = 0, w = 0; if (look) { _a.copy(look.isObject3D ? look.getWorldPosition(_b) : look); toLocal(_a); _a.sub(X[I.head]); _a.y -= height * .07; const y = Math.atan2(_a.x, _a.z), p = -Math.atan2(_a.y, Math.hypot(_a.x, _a.z)); if (Math.abs(y) < 2.0) { ty = clamp(y, -1.15, 1.15); tp = clamp(p, -.6, .5); w = 1; } }
    if (!w) { lk.next -= dt * st.tempo; if (lk.next < 0) { lk.next = 1.6 + rnd() * 3.6; const calm = walk > .4 ? .35 : 1; lk.yT = (rnd() - .5) * .95 * calm; lk.pT = (rnd() - .62) * .28 * calm; } ty = lk.yT; tp = lk.pT; }
    const k = (w ? 6.5 : 3.4) * Math.sqrt(st.tempo), hy = ty * (w ? .86 : .62), hp = tp * (w ? .85 : .6); lk.yv = (lk.yv || 0) + ((hy - lk.yaw) * k * k - 2 * k * (lk.yv || 0)) * dt; lk.pv = (lk.pv || 0) + ((hp - lk.pitch) * k * k - 2 * k * (lk.pv || 0)) * dt; lk.yaw += lk.yv * dt; lk.pitch += lk.pv * dt;
    lk.sacc -= dt; if (lk.sacc < 0) { lk.sacc = .5 + rnd() * 1.7; lk.sx = (rnd() - .5) * .10; lk.sy = (rnd() - .5) * .06; } const gx = clamp((ty - lk.yaw) * .62 + lk.sx, -.26, .26), gy = clamp(-(tp - lk.pitch) * .62 + lk.sy, -.16, .16); lk.gx = damp(lk.gx, gx, 38, dt); lk.gy = damp(lk.gy, gy, 38, dt); u.uGaze.value.set(lk.gx, lk.gy);
    const P = pose, y = lk.yaw, p = lk.pitch; P[SP + 1] += y * .08; P[CH + 1] += y * .13; P[NK + 1] += y * .33; P[HD + 1] += y * .46; P[NK] += p * .35; P[HD] += p * .65; P[HD + 2] -= y * .06;
    blinkT -= dt; if (blinkP < 0 && blinkT < 0) { blinkP = 0; } if (blinkP >= 0) { blinkP += dt / (.21 / Math.sqrt(st.tempo)); blink = blinkP < .32 ? ss(blinkP, 0, .32) : blinkP < .45 ? 1 : 1 - ss(blinkP, .45, 1); if (blinkP >= 1) { blinkP = -1; blink = 0; blinkT = blinkN-- > 0 ? .12 : 1.4 + rnd() * rnd() * 7; if (rnd() < .16) blinkN = 1; } }
    smileV = damp(smileV, smile, 5, dt); u.uSmile.value = smileV; u.uBlink.value = api.eyesClosed ?? Math.max(blink, .14 * smileV);
  }
  function toLocal(v) { if (root.parent && root.parent !== ctx.scene) root.parent.worldToLocal(v); v.sub(root.position); const s = Math.sin(-yaw), k = Math.cos(-yaw), x = v.x * k + v.z * s; v.z = -v.x * s + v.z * k; v.x = x; return v; }
  function toParent(v) { const s = Math.sin(yaw), k = Math.cos(yaw), x = v.x * k + v.z * s; v.z = -v.x * s + v.z * k; v.x = x; return v.add(root.position); }

  // ---------------------------------------------------------------- solve the skeleton from the pose
  const eul = (P, i, q) => q.setFromEuler(_eu.set(P[i], P[i + 1], P[i + 2], 'YXZ'));
  function solve(dt) {
    const P = pose, H = I.hips; eul(P, HR, rig.q[H]); rig.Q[H].copy(rig.q[H]); X[H].copy(rig.rest[H]); X[H].x += P[HP] * LL; X[H].y += P[HP + 1] * LL; X[H].z += P[HP + 2] * LL;
    // where the ankles must be (model space)
    for (const f of feet) { const l = f.l, T = ankle[f.i], o = f.i * 4; _a.copy(f.w); _a.sub(root.position); const s = Math.sin(-yaw), k = Math.cos(-yaw); let x = _a.x * k + _a.z * s, z = -_a.x * s + _a.z * k, y = _a.y + f.fy, pi = f.pitch, fyw = wrap(f.yaw - yaw); const fw = footW.w; if (fw > 0) { const e = fw; x += (l.foot.x * st.width + footW.P[o] * LL * l.mx * -1 * -1 - x) * e; y += (footW.P[o + 1] * LL + pos.y - root.position.y - y) * e; z += (footW.P[o + 2] * LL - z) * e; pi += (footW.P[o + 3] - pi) * e; fyw *= 1 - e; }
      // roll over the ball (heel up) or the heel (toe up)
      const an = l.ankle, bz = pi > 0 ? LL * .17 : -LL * .07, cp = Math.cos(pi), sp = Math.sin(pi), dz = -bz, ay = an * cp - dz * sp, az = bz + an * sp + dz * cp; const toe = l.mx * .10 * st.width + fyw, sy = Math.sin(toe), cy = Math.cos(toe); T.set(x + az * sy, y + ay, z + az * cy); f.q ||= Q(); f.q.setFromEuler(_eu.set(pi, toe, 0, 'YXZ')); }
    let need = 0; for (const f of feet) { _b.copy(rig.off[f.l.i[0]]).applyQuaternion(rig.Q[H]).add(X[H]); const T = ankle[f.i], L = f.l.len * .992, dh = Math.min(L * .98, Math.hypot(T.x - _b.x, T.z - _b.z)); need = Math.max(need, _b.y - (T.y + Math.sqrt(L * L - dh * dh))); } drop = need > drop ? need : damp(drop, need, 14, dt); X[H].y -= drop;
    for (const [n, o] of [['spine', SP], ['chest', CH], ['neck', NK], ['head', HD]]) { eul(P, o, rig.q[I[n]]); rig.fk(I[n]); }
    const Qc = rig.Q[I.chest]; for (let i = 0; i < 2; i++) { const l = arms[i], s = i ? AR : AL, m = l.mx, off = rig.off[l.i[0]], oy = off.y; off.y += P[s + 11] * AA; rig.joint(l.i[0], _a); _c.set(P[s] * m, P[s + 1], P[s + 2]).multiplyScalar(AA).applyQuaternion(Qc).add(_a); _d.set(P[s + 3] * m, P[s + 4], P[s + 5]).applyQuaternion(Qc); _e.set(P[s + 6] * m, P[s + 7], P[s + 8]).applyQuaternion(Qc); rig.arm(l, _c, _d.normalize(), _e.normalize(), P[s + 9], P[s + 10], hand.len * .5); off.y = oy; }
    for (const f of feet) { const k = f.l.mx * (.13 + .1 * footW.w); _d.set(k + Math.sin(wrap(f.yaw - yaw)) * .6, 0, 1).applyQuaternion(rig.Q[H]).normalize(); rig.leg(f.l, ankle[f.i], _d, f.q); }
    rig.finish(); for (let i = 0; i < 2; i++) { const l = arms[i], g = i ? gripR : gripL, h = l.i[2]; g.copy(l.f0).multiplyScalar(hand.len * .5).addScaledVector(l.palm, hand.th * .9 + .006).applyQuaternion(rig.Q[h]).add(X[h]); }
    const lg = u.uLeg.value; for (const f of feet) { const o = f.i * 3, [a, b, d] = f.l.i; lg[o].set(X[a].x, X[a].y, X[a].z, LL * .125); lg[o + 1].set(X[b].x, X[b].y, X[b].z, LL * .092); lg[o + 2].set(X[d].x, X[d].y, X[d].z, LL * .10); }
  }
  // ---------------------------------------------------------------- lantern (pendulum), carried thing, cloth and hair springs
  function attachments(dt) {
    if (lan.obj && lan.self) { const h = arms[1].i[2], fo = arms[1].i[1]; _b.lerpVectors(X[h], X[fo], .22); _b.y -= .012; lan.obj.position.lerpVectors(gripR, _b, lan.ring); lan.obj.quaternion.identity(); }
    else if (lan.obj) {
      const h = arms[1].i[2], fo = arms[1].i[1]; _a.copy(gripR); _b.lerpVectors(X[h], X[fo], .22); _b.y -= .012; lan.piv.lerpVectors(_a, _b, lan.ring); _c.copy(lan.piv); toParent(_c); if (!lan.init) { lan.init = true; lan.bob.copy(_c); lan.bob.y -= lan.len; lan.v.set(0, 0, 0); lan.pp.copy(_c); }
      const n = Math.max(1, Math.ceil(dt / .012)), h2 = dt / n; for (let i = 0; i < n; i++) { _d.lerpVectors(lan.pp, _c, (i + 1) / n); lan.v.y -= 9.81 * h2; _e.subVectors(_c, lan.pp).divideScalar(dt); lan.v.lerp(_e, 1 - Math.exp(-3.2 * h2)); lan.v.multiplyScalar(Math.exp(-.5 * h2)); lan.bob.addScaledVector(lan.v, h2); _e.subVectors(lan.bob, _d).normalize(); if (_e.y > -.25) { _e.y = -.25; _e.normalize(); } _e.multiplyScalar(lan.len).add(_d); lan.v.addScaledVector(_e.clone().sub(lan.bob), 1 / Math.max(h2, 1e-4)); lan.bob.copy(_e); } lan.pp.copy(_c);
      const mv = lan.v.length(); if (mv > 4) lan.v.multiplyScalar(4 / mv); _d.copy(lan.pp).sub(lan.bob).normalize(); const s = Math.sin(-yaw), k = Math.cos(-yaw), x = _d.x * k + _d.z * s; _d.z = -_d.x * s + _d.z * k; _d.x = x; _q.setFromUnitVectors(UP, _d); if (c.tilt) { _q2.setFromAxisAngle(_a.set(1, 0, 0), c.tilt); _q.multiply(_q2); } lan.obj.quaternion.copy(_q); lan.obj.position.copy(lan.off).applyQuaternion(_q).add(lan.piv);
    }
    if (held.obj) {
      const two = !c.lanternObj && holdMode === 'both' || actions.some(a => (a.name === 'give' || a.name === 'receive') && a.w > .5 && !a.out); if (two) { _a.addVectors(gripL, gripR).multiplyScalar(.5); } else { _a.copy(holdMode === 'R' && !c.lanternObj ? gripR : gripL); _a.y += .012; _a.z += held.half.z * .15; }
      held.two = damp(held.two ?? +two, two ? 1 : 0, 9, dt); _a.y += held.half.y * (1 - .55 * held.two); _q.copy(rig.Q[I.chest]); _q.slerp(_q2.identity(), .55); _b.copy(held.off).applyQuaternion(_q).add(_a);
      if (held.t < 1) { held.t = Math.min(1, held.t + dt / .45); const e = ss(held.t, 0, 1); held.obj.position.lerpVectors(held.m0, _b, e); held.obj.position.y += .05 * Math.sin(Math.PI * e); held.obj.quaternion.copy(held.q0).slerp(_q, e); } else { held.obj.position.copy(_b); held.obj.quaternion.copy(_q); }
    }
    const n = Math.max(1, Math.ceil(dt / .016)), h = dt / n, ti = U.uTime.value, gust = .5 + .5 * Math.sin(ti * .43 + 1.3) * Math.sin(ti * .27); u.uGust.value = gust * (opts.wind ?? 1); { const a = actions.find(a => a.name === 'sit'), k = a ? ss(a.w, 0, 1) : 0; u.uSit.value = k; u.uEnv.value = 1 - k; }
    const hy = pose[HR + 1]; const hvy = (hy - (c.hyP ?? hy)) / dt; c.hyP = hy; const wind = (opts.wind ?? 1) * (.012 + .022 * gust);
    for (let j = 0; j < 3; j++) { const s = sway[j], T = tw[j]; for (let i = 0; i < n; i++) { _a.set(-vel.x * s.d - .30 * wind * 3, 0, -vel.z * s.d - wind * 3 * (.8 + .2 * Math.sin(ti * 1.7 + j))); const k = s.w * s.w, dmp = 2 * s.z * s.w; s.v.x += ((_a.x - s.o.x) * k - s.v.x * dmp - acc.x * .55) * h; s.v.z += ((_a.z - s.o.z) * k - s.v.z * dmp - acc.z * .55) * h; s.o.x += s.v.x * h; s.o.z += s.v.z * h; T.v += (-T.a * k * 1.3 - T.v * dmp * 1.2 - 0) * h; T.a += (T.v - (yawRate + hvy) * .55) * h; T.a = clamp(T.a, -.5, .5); }
      const m = Math.hypot(s.o.x, s.o.z); if (m > .20) { s.o.multiplyScalar(.20 / m); s.v.multiplyScalar(.8); } const sn = Math.sin(-yaw), k = Math.cos(-yaw); u.uSw.value[j].set(s.o.x * k + s.o.z * sn, 0, -s.o.x * sn + s.o.z * k, T.a); }
    for (let i = 1; i < 8; i++) { const on = mask >> (i - 1) & 1; orn[i] = clamp(orn[i] + (on ? dt / 1.1 : -dt / .4)); u.uOrn.value[i] = ss(orn[i], 0, 1); }
    // catch-lights: the moon and the strongest warm light, in eye coordinates
    const qh = _q.copy(rig.Q[I.head]).invert(); _a.copy(U.uMoonDir.value); { const s = Math.sin(-yaw), k = Math.cos(-yaw), x = _a.x * k + _a.z * s; _a.z = -_a.x * s + _a.z * k; _a.x = x; } _a.applyQuaternion(qh); const f = clamp(_a.z * .6 + .5); u.uEyeL.value.set(clamp(_a.x * .30 + .06, -.22, .24), clamp(.16 + _a.y * .2, .14, .27), .75 + 1.25 * f, 0);
    headPos(_b); let best = 0; _c.set(0, 0, 0); const test = (p, r, col) => { const d = p.distanceTo(_b), w2 = clamp(1 - (d / r) ** 4), e = w2 * w2 / (d * d + .25) * (col.x + col.y) * .5; if (e > best) { best = e; _c.copy(p); } }; for (let i = 0; i < U.uLP.value.length; i++) test(_d.copy(U.uLP.value[i]), U.uLP.value[i].w, U.uLC.value[i]); test(_d.copy(U.uLan.value), U.uLan.value.w, U.uLanC.value);
    toLocal(_c); _c.sub(X[I.head]).normalize().applyQuaternion(qh); u.uEyeW.value.set(clamp(_c.x * .42, -.30, .30), clamp(_c.y * .42 - .04, -.30, .10), clamp(best * 1.1, 0, 1.6) * clamp(_c.z * 1.5 + .5), 0);
  }
  const headPos = v => { root.updateWorldMatrix(true, false); return v.copy(X[I.head]).add(_e.set(0, height * .085, 0).applyQuaternion(rig.Q[I.head])).applyMatrix4(root.matrixWorld); };
  function visible() { const cam = ctx.camera; if (!cam) return true; _mat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_mat); root.getWorldPosition(_sph.center); _sph.center.y += height * .5; _sph.radius = height * 1.6; return _fr.intersectsSphere(_sph); }

  const api = {
    root, mesh, rig, material: main, uniforms: u, height, style: st, eyesClosed: null, pos, riding: false,
    headPos, handPos(v, side = 'R') { root.updateWorldMatrix(true, false); return v.copy(side === 'L' ? gripL : gripR).applyMatrix4(root.matrixWorld); },
    lanternPos(v) { if (!lan.obj) return api.handPos(v, 'R'); if (lan.self) return lan.obj.center(v); return v.copy(lan.bob).applyMatrix4(root.parent ? root.parent.matrixWorld : _mat.identity()); },
    setPos(x, y, z) { if (x.isVector3) { z = x.z; y = x.y; x = x.x; } const j = started ? Math.hypot(x - pos.x, z - pos.z) : 9; pos.set(x, y, z); if (j > 1.4) { started = true; resetFeet(); root.position.copy(pos); } return api; },
    face(y, instant) { yawT = wrap(y); if (instant) { yaw = yawT; yawV = 0; yawRate = 0; root.rotation.y = yaw; if (!c.moving) resetFeet(); } return api; },
    faceTo(p, instant) { return api.face(Math.atan2(p.x - pos.x, p.z - pos.z), instant); },
    get yaw() { return yaw; }, set yaw(v) { api.face(v, true); }, get speed() { return spd; }, set speed(v) { forced = v; },
    get state() { const a = actions.findLast(a => !a.out); return a ? a.name : holdObj ? (walk > .4 ? 'carry' : 'hold') : walk > .4 ? 'walk' : 'idle'; }, get busy() { return actions.some(a => !a.out && !a.m.loop); }, get holding() { return holdObj; },
    get smile() { return smile; }, set smile(v) { smile = clamp(v); },
    play(name, o = {}) { if (typeof o === 'function') o = { onDone: o }; for (const a of actions) if (!a.out) { a.out = true; if (!a.done) { a.done = true; if (!a.m.loop && a.name !== name) fire(a.o.onDone); } } if (o.seat != null) c.seat = o.seat; if (name === 'hold' && o.object) { api.hold(o.object, o.hand); } const m = MOVES[name]; if (m) actions.push({ name, m, o, t: 0, w: 0, rate: o.rate ?? 1, out: false, done: false, handed: false }); else fire(o.onDone); return api; },
    stop() { return api.play('idle'); },
    /** carry something. The thing becomes a child of the character; hold(null) detaches it and returns it (world pose kept). */
    hold(obj, mode = 'both') {
      if (obj === holdObj && obj) { holdMode = mode; return obj; } const old = holdObj; if (old) { root.updateWorldMatrix(true, false); if (old.parent === root) { (ctx.scene || root.parent)?.attach(old); } } holdObj = held.obj = obj || null; c.holding = !!obj; if (!obj) return old; holdMode = mode;
      const from = !!obj.parent; root.updateWorldMatrix(true, false); if (from) root.attach(obj); else root.add(obj); held.m0.copy(obj.position); held.q0.copy(obj.quaternion); held.t = from && held.m0.distanceTo(X[I.chest]) < 2.5 ? 0 : 1; held.two = undefined;
      const p = obj.position.clone(), q = obj.quaternion.clone(); obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.updateMatrix(); const save = root.matrixWorld.clone(); obj.parent = null; obj.updateMatrixWorld(true); _box.setFromObject(obj); obj.parent = root; root.matrixWorld.copy(save); obj.position.copy(p); obj.quaternion.copy(q); if (_box.isEmpty()) _box.set(V(-.1, -.1, -.1), V(.1, .1, .1)); _box.getSize(_a); held.half.copy(_a).multiplyScalar(.5); _box.getCenter(_b); held.off.copy(_b).negate(); c.heldHW = clamp(held.half.x / AA, .08, .52); c.heldD = clamp(held.half.z / AA, .05, .5); return obj; },
    /** the hand lantern: hangs from the right hand and swings. userData.grip (Vector3) overrides the hanging point (default: top of its box) */
    lantern(obj) { if (lan.obj && lan.obj.parent === root) root.remove(lan.obj); lan.obj = c.lanternObj = obj || null; c.busyR = !!obj; lan.init = false; lan.self = !!obj && typeof obj.center === 'function'; if (!obj) return; if (lan.self) { obj.position.copy(gripR); obj.quaternion.identity(); root.add(obj); return; } obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.removeFromParent(); obj.updateMatrixWorld(true); _box.setFromObject(obj); if (obj.userData.grip) lan.off.copy(obj.userData.grip).negate(); else lan.off.set(-(_box.min.x + _box.max.x) / 2, _box.isEmpty() ? 0 : -_box.max.y + .008, -(_box.min.z + _box.max.z) / 2); lan.len = _box.isEmpty() ? .2 : clamp((_box.max.y - _box.min.y) * .62, .10, .32); root.add(obj); },
    lookAt(v) { look = v ? (v.isObject3D ? v : (look && !look.isObject3D ? look.copy(v) : v.clone())) : null; return api; },
    /** bit n-1 = gift n (aX.z) */
    setOrnaments(m, instant) { mask = m | 0; if (instant) for (let i = 1; i < 8; i++) orn[i] = mask >> (i - 1) & 1; return api; },
    update(dt) {
      if (!(dt > 0)) return; dt = Math.min(dt, .1); frame++; if (!started) { started = true; resetFeet(); root.position.copy(pos); }
      const jump = pos.distanceTo(prev), ride = api.riding || root.parent && root.parent !== ctx.scene && api.riding !== false; _a.subVectors(pos, prev).divideScalar(dt); const vy = _a.y; _a.y = 0; if (api.riding || jump > 1.2) { for (const f of feet) { f.w.x += pos.x - prev.x; f.w.z += pos.z - prev.z; f.w.y += pos.y - prev.y; f.from.add(_b.subVectors(pos, prev)); } _a.set(0, 0, 0); } prev.copy(pos);
      _b.copy(vel); vel.lerp(_a, 1 - Math.exp(-28 * dt)); _b.subVectors(vel, _b).divideScalar(dt); acc.lerp(_b.clampLength(0, 14), 1 - Math.exp(-20 * dt)); const hv = Math.hypot(vel.x, vel.z); slope = damp(slope, hv > .1 ? clamp(vy / hv, -.9, .9) : 0, 8, dt);
      const dy = wrap(yawT - yaw), w0 = st.turn * 1.5, tv = clamp(dy * w0, -st.turn, st.turn); yawV = damp(yawV, tv, 18, dt); if (Math.abs(yawV * dt) > Math.abs(dy)) yawV = dy / dt; yaw = wrap(yaw + yawV * dt); yawRate = damp(yawRate, yawV, 14, dt);
      { const s = Math.sin(-yaw), k = Math.cos(-yaw); lvel.set(vel.x * k + vel.z * s, 0, -vel.x * s + vel.z * k); lacc.set(acc.x * k + acc.z * s, 0, -acc.x * s + acc.z * k); }
      visY = Math.abs(pos.y - visY) > .8 || api.riding ? pos.y : damp(visY, pos.y, 14, dt); root.position.set(pos.x, visY, pos.z); root.rotation.y = yaw; u.uBaseY.value = ground(pos.x, pos.z, pos.y);
      // people nobody can see only keep their clocks running
      if (opts.cull !== false && meshName !== 'princess' && !visible()) { api.asleep = true; for (const a of [...actions]) { a.t += dt * a.rate; if (a.m.hand && !a.handed && a.t >= a.m.hand) { a.handed = true; const ob = holdObj; if (a.name === 'give' && a.o.to && ob) a.o.to.hold(ob, a.o.toMode || 'both'); fire(() => a.o.onHand?.(ob)); } if (!a.m.loop && a.t >= a.m.dur) { a.out = true; if (!a.done) { a.done = true; fire(a.o.onDone); } actions.splice(actions.indexOf(a), 1); } } return; } if (api.asleep) { api.asleep = false; resetFeet(); }
      const n = dt > .045 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) locomotion(h); basePose(dt); layers(dt); looking(dt); solve(dt); attachments(dt); root.updateWorldMatrix(true, false); rig.publish(root.matrixWorld, published);
    },
  };
  resetFeet(); basePose(.016); solve(.016); rig.publish(root.matrixWorld, published); return api;
}
