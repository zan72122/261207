"use strict";
/* ============================================================ 赤ちゃんマンタ：マンタが来るたびに1匹生まれて、お母さんについて泳ぐ
   水槽と同じ7色。夜をまたいでも、ページを閉じても、いっしょにいる */
const BABY = { n: 0, max: 7, list: [], hist: [], step: .15, key: 'n02.babies' };
const babyLoad = () => { try { return clamp(parseInt(localStorage.getItem(BABY.key), 10) || 0, 0, BABY.max); } catch (e) { return 0; } };
const babySave = () => { try { localStorage.setItem(BABY.key, BABY.n); } catch (e) { /* 保存できなくても、その日のうちは遊べる */ } };
/* 生まれる順：となりどうしで色がかわるように */
const BABY_HUE = [6, 2, 1, 4, 0, 3, 5];
function buildFamily() {
  const g = mantaGeo(36, 14, 1.35);
  for (let k = 0; k < BABY.max; k++) {
    const m = MANTA.mesh.material.clone(); for (const q in U) m.uniforms[q] = U[q]; m.uniforms.uMos = MANTA.u.uMos; m.uniforms.uGrain = MANTA.u.uGrain;
    const h = HUES[BABY_HUE[k]].em; m.uniforms.uFlap = { value: new THREE.Vector4(k, 1, 0, 0) }; m.uniforms.uGlowM = { value: 0 }; m.uniforms.uTint = { value: new THREE.Vector4(h.r, h.g, h.b, 1) };
    const mesh = addMesh(g, m, 1); mesh.visible = false;
    const row = Math.floor(k / 2), side = k % 2 ? 1 : -1;
    BABY.list.push({ k, mesh, u: m.uniforms, hue: BABY_HUE[k], p: V3(), q: new THREE.Quaternion(), flap: k * 1.7, s: 0, born: 1, roll: 0, back: 2.6 + row * 2.5 + (k % 2) * .9, side: side * (2.7 + (row % 2) * 1.5), up: -.5 - (row % 2) * .7, seed: k * 2.1 });
  }
  BABY.n = babyLoad();
}
/* お母さんが通った道を、同じ間かくの点でおぼえておく */
function trailReset() { const H = BABY.hist; H.length = 0; const f = _bf.copy(MQ.f).normalize(); for (let i = 110; i >= 0; i--) H.push({ p: MQ.p.clone().addScaledVector(f, -i * BABY.step), q: MQ.q.clone() }); for (const b of BABY.list) b.fresh = 1; }
function trailPush() { const H = BABY.hist; if (!H.length) return trailReset(); const a = H[H.length - 1], d = a.p.distanceTo(MQ.p); if (d > 6) return trailReset(); const n = Math.min(12, Math.floor(d / BABY.step)); for (let i = 1; i <= n; i++) { const o = H.length > 110 ? H.shift() : { p: V3(), q: new THREE.Quaternion() }; o.p.copy(a.p).lerp(MQ.p, i * BABY.step / d); o.q.copy(MQ.q); H.push(o); } }
const _bm = new THREE.Matrix4(), _bq2 = new THREE.Quaternion(), _bf = V3(), _bx = V3(), _by = V3(), _bz = V3(), _bq = new THREE.Quaternion(), _bt = V3();
/* 山場のまんなかで、お母さんのつばさの下から1匹生まれる */
function babyBorn() {
  const all = BABY.n >= BABY.max; if (!all) { const b = BABY.list[BABY.n++]; babySave(); b.born = 0; b.s = 0; b.roll = 0; b.fresh = 1; b.solo = 4.2; const c = rgb(HUES[b.hue].em, 1.5); for (let i = 0; i < 3; i++) ringFx(MQ.p, 2.4 + i * 1.3, c, 1.1 + i * .25, .8); for (let i = 0; i < 34; i++) { const a = rnd(TAU), v = rnd(1, 4.6); fx({ kind: Math.random() < .6 ? K_STAR : K_GLOW, x: MQ.p.x, y: MQ.p.y - .5, z: MQ.p.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: rnd(-1, 1), drag: 1.5, g: .4, life: rnd(1.4, 3.4), size: rnd(.2, .5), col: Math.random() < .7 ? c : C_WARM, spin: rnd(-2, 2), floor: 1 }); } sfx('born'); }
  else { BABY.list.forEach((b, i) => { b.rollIn = i * .16; }); sfx('shine'); }                            // 7匹そろったあとは、みんなで順にくるん
}
function familyTick(dt) {
  const on = MANTA.mesh.visible, H = BABY.hist; if (on) trailPush();
  for (const b of BABY.list) {
    const vis = on && b.k < BABY.n && H.length > 100; b.mesh.visible = vis; if (!vis) { b.fresh = 1; continue; }
    if (b.rollIn !== undefined && (b.rollIn -= dt) < 0) { b.rollIn = undefined; b.roll = 1; } if (b.roll > 0) b.roll = Math.max(0, b.roll - dt * .85); else if (G.phase === 'after' && Math.random() < dt * .035) b.roll = 1;
    b.born = Math.min(1, b.born + dt * .45); const near = smooth(0, 1, b.born), t = G.t, h = H[clamp(H.length - 1 - Math.round(b.back * near / BABY.step), 0, H.length - 1)];
    _bx.set(1, 0, 0).applyQuaternion(h.q); _by.set(0, 1, 0).applyQuaternion(h.q);
    _bt.copy(h.p).addScaledVector(_bx, (b.side + Math.sin(t * .7 + b.seed) * .55) * near).addScaledVector(_by, (b.up + Math.sin(t * 1.1 + b.seed * 2) * .45) * near); _bt.y += Math.sin(t * .9 + b.seed) * .2;
    /* 生まれたばかりの子は、まんなかでくるくる泳いで見せてから、お母さんを追いかける */
    let w = 0; if (b.solo > 0) { b.solo -= dt; const a = -b.solo * 2.6, k = smooth(0, .8, b.solo); w = k; _bz.set(.4 + Math.cos(a) * 1.9, 11.4 + Math.sin(a) * 1.35, -4.6); if (b.fresh) { b.p.copy(MQ.p); b.q.copy(h.q); b.fresh = 0; } _bt.lerp(_bz, k); if (Math.random() < dt * 22) fx({ kind: Math.random() < .5 ? K_STAR : K_GLOW, x: b.p.x, y: b.p.y, z: b.p.z, vy: -.3, g: .3, drag: .6, life: rnd(1.2, 2.6), size: rnd(.16, .34), col: rgb(HUES[b.hue].em, 1.4), spin: rnd(-2, 2) }); }
    if (b.fresh) { b.p.copy(_bt); b.q.copy(h.q); b.fresh = 0; } _bz.copy(b.p); b.p.lerp(_bt, 1 - Math.exp(-5 * dt));
    _bq.setFromAxisAngle(_bt.set(0, 0, 1), Math.sin(t * .8 + b.seed) * .22 + smooth(0, 1, b.roll) * TAU * Math.sign(b.side)).premultiply(h.q); if (w > 0) { const a = -b.solo * 2.6; _bz.set(-Math.sin(a) * 1.9, Math.cos(a) * 1.35, 0).normalize(); _by.set(0, -.42, 1).normalize(); _bx.crossVectors(_by, _bz).normalize(); _by.crossVectors(_bz, _bx); _bq.slerp(_bq2.setFromRotationMatrix(_bm.makeBasis(_bx, _by, _bz)), w); } b.q.slerp(_bq, 1 - Math.exp(-(b.roll > 0 ? 16 : 5) * dt));
    b.s = damp(b.s, (1.62 + .10 * Math.sin(b.seed)) * lerp(.25, 1, near) * (1 + .25 * w), 5, dt); b.flap += dt * (3.1 + (b.roll > 0 ? 3 : 0) + (G.sky > 0 ? 1.2 : 0)); b.u.uFlap.value.set(b.flap, .92, 0, 0); b.u.uGlowM.value = damp(b.u.uGlowM.value, MQ.glow * 1.05 + (b.roll > 0 ? .5 : 0), 4, dt);
    b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); b.mesh.scale.setScalar(b.s);
  }
}
/* 天井の赤ちゃんにさわると、くるんと回ってこたえる */
function tapBaby(cx, cy, r) { let best = null; for (const b of BABY.list) { if (!b.mesh.visible) continue; _bt.copy(b.p).project(camera); if (_bt.z > 1) continue; const d = Math.hypot((_bt.x * .5 + .5) * r.width - cx, (.5 - _bt.y * .5) * r.height - cy); if (d < r.height * .075 && (!best || d < best.d)) best = { b, d }; } if (!best) return false; const b = best.b; b.roll = 1; sparkle(b.p, 14, rgb(HUES[b.hue].em, 1.4), 2.2, .42); ringFx(b.p, 1.5, rgb(HUES[b.hue].em, 1.3), .9, .8); sfx('baby', b.k); return true; }
