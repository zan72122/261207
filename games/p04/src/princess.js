// 姫：骨の動きはすべて式で作る。手足は目標点への逆算（二関節）、裾・ケープ・編み髪はばね
import * as THREE from 'three';
import { Rig, loadFig, rigged } from './dyn.js'; import { world } from './world.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), lp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const eu = new THREE.Euler(); const qe = (q, x, y, z) => q.setFromEuler(eu.set(x, y, z, 'YXZ'));
const NS = 8;
// 姿勢：手の目標（左手側。右は鏡写し）、ひじの向き、胴と頭の傾き
const POSE = {
  idle: { L: [.192, .560, .040], pole: [.5, -.15, -1], chest: 0, head: 0, lid: 0, brow: 0, crouch: 0 },
  hold: { L: [.034, .700, .165], pole: [1, -.8, -.4], chest: .02, head: -.04, lid: 0, brow: .5, crouch: 0 },
  pray: { L: [.015, .735, .135], pole: [1, -.9, -.2], chest: .08, head: .26, lid: 1, brow: .3, crouch: 0 },
  up: { L: [.015, .720, .130], pole: [1, -.9, -.2], chest: -.14, head: -.42, lid: -.05, brow: 1, crouch: 0 },
  cheer: { L: [.185, 1.045, .030], pole: [1, -.2, -.5], chest: -.10, head: -.18, lid: .82, brow: 1, crouch: 0 },
  twirl: { L: [.310, .700, .010], pole: [.2, -.5, -1], chest: -.03, head: -.08, lid: .75, brow: .8, crouch: 0 },
  pick: { L: [.120, .400, .185], pole: [.8, -.1, -1], chest: .46, head: .05, lid: 0, brow: .4, crouch: .062 },
  peek: { L: [.070, .800, .205], pole: [1, -.7, -.6], chest: .20, head: -.12, lid: .0, brow: .2, crouch: .015 },
  sit: { L: [.085, .600, .150], pole: [1, -.5, -1], chest: -.05, head: -.20, lid: 0, brow: .7, crouch: 0, sit: 1 },
  wave: { L: [.192, .560, .040], pole: [.5, -.15, -1], chest: 0, head: -.05, lid: .1, brow: 1, crouch: 0, wave: 1 },
  push: { L: [.10, .800, .215], pole: [1, -.6, -.5], chest: .10, head: .02, lid: 0, brow: .5, crouch: 0 },
};
export async function makePrincess(scene) {
  const fig = await loadFig('princess.bin'), rig = new Rig({ h: 1.1 }), R = rigged(fig, rig, { side: THREE.DoubleSide }), { mesh, B, bones } = R; mesh.name = 'princess'; scene.add(mesh); const H = {}; for (const b of bones) H[b.name] = b.userData.head;
  const QM = {}, PM = {}; for (const b of bones) { QM[b.name] = Q(); PM[b.name] = H[b.name].clone(); }
  const par = {}; fig.h.bones.forEach(b => par[b.n] = b.p < 0 ? null : fig.h.bones[b.p].n); const off = {}; for (const n in par) off[n] = par[n] ? H[n].clone().sub(H[par[n]]) : V(0, 0, 0);
  const iq = Q(), t1 = V(0, 0, 0), t2 = V(0, 0, 0), t3 = V(0, 0, 0), t4 = V(0, 0, 0), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = Q(), q2 = Q();
  const fk = n => PM[n].copy(off[n]).applyQuaternion(QM[par[n]]).add(PM[par[n]]);
  const setQ = (n, q) => { QM[n].copy(q); B[n].quaternion.copy(iq.copy(QM[par[n]]).invert()).multiply(q); };
  const basis = (q, a, p, m) => { t3.copy(a).normalize(); t4.copy(p).addScaledVector(t3, -p.dot(t3)).normalize(); const c = t2.crossVectors(t3, t4); m.makeBasis(t3, t4, c); return q.setFromRotationMatrix(m); };
  // 二関節の逆算：a=付け根 b=中間 c=先端、T=目標、P=曲げる向き
  const limb = (a, b, c, T, pole, restPole) => {
    fk(a); const S = PM[a], U = t1.copy(H[b]).sub(H[a]).clone(), W = H[c].clone().sub(H[b]), lu = U.length(), lw = W.length(); const D = T.clone().sub(S); let d = cl(D.length(), .04, (lu + lw) * .998); D.normalize(); const ca = cl((lu * lu + d * d - lw * lw) / (2 * lu * d), -1, 1), sa = Math.sqrt(1 - ca * ca); const P = pole.clone().addScaledVector(D, -pole.dot(D)).normalize(); const E = S.clone().addScaledVector(D, lu * ca).addScaledVector(P, lu * sa); const K = S.clone().addScaledVector(D, d);
    basis(q1, U, restPole, m1); basis(q2, E.clone().sub(S), P, m2); setQ(a, q2.multiply(q1.invert())); fk(b); basis(q1, W, restPole, m1); basis(q2, K.clone().sub(E), P, m2); setQ(b, q2.clone().multiply(q1.invert())); fk(c);
  };
  const st = { pose: 'idle', L: V(...POSE.idle.L), R: V(-POSE.idle.L[0], POSE.idle.L[1], POSE.idle.L[2]), pL: V(...POSE.idle.pole), pR: V(...POSE.idle.pole), chest: 0, head: 0, lid: 0, brow: 0, crouch: 0, reach: null, reachW: 0, look: null, lookY: 0, lookP: 0, eyeY: 0, eyeP: 0, spin: 0 };
  const sk = Array.from({ length: NS }, () => [0, 0, 0, 0]); const cp = [[0, 0], [0, 0], [0, 0]], br = Array.from({ length: 5 }, () => [0, 0, 0, 0]); const pv = V(0, 0, 0), ac = V(0, 0, 0); let ph = 0, walk = 0, blink = 2, bl = 0, lastYaw = 0, omega = 0, tt = 0, lean = 0;
  const F = { L: 0, R: 0 }; const api = { mesh, rig, st, pos: V(0, 0, 0), yaw: 0, vel: V(0, 0, 0), step: null, hand: { L: V(0, 0, 0), R: V(0, 0, 0) }, chest: V(0, 0, 0), headP: V(0, 0, 0), B };
  let sideStep = 0;
  api.update = dt => {
    dt = Math.min(dt, .05); tt += dt; const P = POSE[st.pose], k = 1 - Math.exp(-dt * 9), k2 = 1 - Math.exp(-dt * 5); const yaw = api.yaw, c = Math.cos(yaw), s = Math.sin(yaw); const lv = V(api.vel.x * c - api.vel.z * s, 0, api.vel.x * s + api.vel.z * c); const sp = Math.hypot(lv.x, lv.z); ac.lerp(lv.clone().sub(pv).divideScalar(Math.max(dt, .008)), .25); pv.copy(lv); let dy = yaw - lastYaw; dy -= Math.round(dy / 6.28318) * 6.28318; lastYaw = yaw; omega = lp(omega, cl(dy / Math.max(dt, .008), -14, 14), .3);
    walk = lp(walk, cl(sp / 1.2, 0, 1), k); const stride = lp(.20, .42, cl(sp / 2.2, 0, 1)); const op = ph; ph += sp * dt / (stride * 2) * 6.28318; if (sp > .2 && Math.floor(op / Math.PI + .5) !== Math.floor(ph / Math.PI + .5)) { sideStep ^= 1; api.step && api.step(sideStep, sp); }
    st.chest = lp(st.chest, P.chest, k2); st.head = lp(st.head, P.head, k2); st.brow = lp(st.brow, P.brow, k2); st.sit = lp(st.sit || 0, P.sit || 0, k2); st.wave = lp(st.wave || 0, P.wave || 0, k2); st.crouch = lp(st.crouch, P.crouch, k2);
    st.L.lerp(t1.set(...P.L), k * .75); st.R.lerp(t1.set(-P.L[0], P.L[1], P.L[2]), k * .75); st.pL.lerp(t1.set(...P.pole), k); st.pR.lerp(t1.set(...P.pole), k); st.reachW = lp(st.reachW, st.reach ? 1 : 0, k * .8);
    // 胴
    const sw = Math.sin(ph), co = Math.cos(ph * 2), br_ = Math.sin(tt * 1.7) * .5 + .5, idl = 1 - walk; lean = lp(lean, cl(ac.z * .02, -.12, .12) + sp * .045, k); const bob = walk * (.010 + .010 * cl(sp / 2, 0, 1)) * co - st.crouch;
    PM.root.set(0, 0, 0); QM.root.identity(); const sway = idl * Math.sin(tt * .55) * .006; B.hips.position.set(H.hips.x + sway + walk * .010 * Math.cos(ph), H.hips.y + bob, H.hips.z - st.crouch * .35); PM.hips.copy(B.hips.position); B.root.quaternion.identity();
    setQ('hips', qe(q1, lean * .5 + st.chest * .25, walk * .16 * sw, walk * .035 * Math.cos(ph) + sway * 2.5)); fk('spine'); setQ('spine', qe(q1, lean + st.chest * .6 + br_ * .008, walk * -.02 * sw, -sway * 2)); fk('chest'); setQ('chest', qe(q1, lean + st.chest - br_ * .012, walk * -.15 * sw + st.lookY * .18, -sway * 3)); fk('neck');
    // 視線：見たいものへ頭と目を向ける
    let ty = 0, tp = st.head; if (st.look) { const d = t1.copy(st.look).sub(api.pos); const lx = d.x * c - d.z * s, lz = d.x * s + d.z * c, ly = d.y - .99; ty = Math.atan2(lx, lz); if (Math.abs(ty) > 1.9) ty = 0; tp += -Math.atan2(ly, Math.hypot(lx, lz)); } else if (idl > .5 && st.pose === 'idle') ty = .28 * Math.sin(tt * .37) * ss(.2, .7, Math.sin(tt * .23));
    const hy = cl(ty, -1.0, 1.0), hp = cl(tp, -.75, .45); st.lookY = lp(st.lookY, hy, k2 * .9); st.lookP = lp(st.lookP, hp, k2 * .9); st.eyeY = lp(st.eyeY, cl(ty - st.lookY, -.42, .42), k * 1.4); st.eyeP = lp(st.eyeP, cl((st.look ? tp : 0) - (st.look ? st.lookP : 0), -.3, .3), k * 1.4);
    setQ('neck', qe(q1, (lean + st.chest) * .5 + st.lookP * .35, st.lookY * .45, 0)); fk('head'); setQ('head', qe(q1, st.lookP + idl * .015 * Math.sin(tt * 1.1), st.lookY * .95 + walk * .02 * sw, Math.sin(tt * .43) * .03 * idl)); fk('brow'); B.brow.position.copy(off.brow).y += st.brow * .0045; B.brow.quaternion.identity();
    blink -= dt; if (blink < 0) { blink = 1.8 + Math.random() * 3.4; bl = 1; } bl = Math.max(0, bl - dt * 7.5); const b_ = bl > 0 ? Math.sin(Math.min(1, bl) * Math.PI) : 0; st.lid = lp(st.lid, P.lid, k); const lid = cl(.15 + .85 * Math.max(st.lid, b_) - Math.min(0, st.lookP) * 0, -.1, 1); for (const a of ['L', 'R']) { B['eye' + a].quaternion.copy(qe(q1, st.eyeP + .02, st.eyeY, 0)); B['lid' + a].quaternion.copy(qe(q1, lid * 1.13 + st.eyeP * .35 * (1 - lid), 0, 0)); }
    // 腕
    for (const a of ['L', 'R']) { const sg = a === 'L' ? 1 : -1, T = st[a].clone(), po = st['p' + a].clone(); po.x *= sg; T.y += bob * .9; T.z += lean * .15; if (st.pose === 'idle' || st.pose === 'twirl') { const w = walk * (st.pose === 'idle' ? 1 : .2), q = -sg * Math.cos(ph) * w; T.z += .115 * q + .01 * w; T.y += .040 * Math.abs(q) + .012 * w; T.x -= sg * .012 * w; T.y += idl * .003 * Math.sin(tt * 1.7); } else { T.applyQuaternion(q1.setFromAxisAngle(X, (st.chest) * .4)); }
      if (a === 'R' && st.wave > .01) { T.lerp(t1.set(-.235 + .045 * Math.sin(tt * 9), 1.03, .06), st.wave); po.lerp(t1.set(-1, -.6, -.4), st.wave); }
      if (a === 'R' && st.reachW > .01 && (st.reach || st._r)) { if (st.reach) { const d = t1.copy(st.reach).sub(api.pos); st._r = V(d.x * c - d.z * s, d.y, d.x * s + d.z * c); } T.lerp(st._r, st.reachW); po.lerp(t1.set(-.7, -.8, -.3), st.reachW); } limb('arm' + a, 'fore' + a, 'hand' + a, T, po, V(sg * .55, .35, -1)); setQ('hand' + a, QM['fore' + a]); st.palm = lp(st.palm || 0, st.pose === 'pray' || st.pose === 'up' ? 1 : 0, k * .5); if (st.palm > .01) { basis(q1, t1.copy(H['hand' + a]).sub(H['fore' + a]).clone(), Z, m1); basis(q2, V(-sg * .10, .93, .36), V(0, .36, -.93), m2); setQ('hand' + a, q2.multiply(q1.invert()).slerp(QM['fore' + a], 1 - st.palm).clone()); } const h = t1.copy(H['hand' + a]).sub(H['fore' + a]).normalize().multiplyScalar(.05).applyQuaternion(QM['fore' + a]).add(PM['hand' + a]); api.hand[a].set(api.pos.x + h.x * c + h.z * s, api.pos.y + h.y, api.pos.z - h.x * s + h.z * c); }
    // 脚：足の置き場を決めて逆算。石段や坂では足ごとに地面へ合わせる
    for (const a of ['L', 'R']) { const sg = a === 'L' ? 1 : -1, p = ph + (sg > 0 ? 0 : Math.PI), T = H['foot' + a].clone(); const sz = Math.cos(p) * stride * .5, up = Math.max(0, -Math.sin(p)); T.z += walk * sz; T.y += walk * up * lp(.045, .085, cl(sp / 2, 0, 1)); T.x *= lp(1, .72, walk); if (st.sit > .01) T.lerp(t1.set(sg * .062, .300 + .035 * Math.sin(tt * 2.1 + sg * 1.3), .235 + .03 * Math.cos(tt * 2.1 + sg * 1.3)), st.sit); const wx = api.pos.x + T.x * c + T.z * s, wz = api.pos.z - T.x * s + T.z * c; const g = cl(world.height(wx, wz) - api.pos.y, -.16, .18); F[a] = lp(F[a], g, 1 - Math.exp(-dt * 18)); T.y += F[a] * (1 - st.sit); const pitch = walk * (up * .55 - .28 * ss(.55, 1, Math.cos(p)) * (up < .05 ? 1 : 1) + .5 * ss(-.4, -1, Math.cos(p))); T.y += Math.max(0, pitch) * .05; limb('leg' + a, 'shin' + a, 'foot' + a, T, V(sg * .08, 0, 1), V(0, .1, 1)); setQ('foot' + a, qe(q1, pitch, sg * .10 * idl, 0)); }
    // 裾：八つの向きごとに、外へ開く角度をばねで追う。脚が当たれば押し出す
    const legs = ['L', 'R'].flatMap(a => [[PM['shin' + a], .052], [PM['foot' + a], .050]]); const gust = Math.sin(tt * 1.35 + api.pos.x * .42) * .5 + .5;
    for (let i = 0; i < NS; i++) { const f = i / NS * 6.28318, dx = Math.sin(f), dz = Math.cos(f), S = sk[i]; const drive = -(lv.x * dx + lv.z * dz) * .115 - (ac.x * dx + ac.z * dz) * .010 + omega * omega * .0085 + (.03 + .05 * gust * gust) * (dx * .8 * c - dz * .8 * s) * .6; let a = cl(drive, -.22, .95), b = cl(drive * 1.35, -.30, 1.0); let mA = -1, mB = -1; for (const [p, r] of legs) { const q = p.x * dx + p.z * dz + r, lat = Math.abs(p.x * dz - p.z * dx); if (lat > .13) continue; const hgt = .56 + bob - p.y; if (hgt > .10 && hgt < .30) mA = Math.max(mA, Math.atan2(q - .075, hgt) - .46); else if (hgt > .28) mB = Math.max(mB, Math.atan2(q - .080, hgt) - .44); } { const w = st.sit || 0; if (w > .01) { const fr = cl(dz * 1.35 + .25, 0, 1), bk = cl(-dz, 0, 1); a = lp(a, .55 + .62 * fr + .30 * bk, w); b = lp(b, .25 - .55 * fr + .30 * bk, w); if (w > .3) mA = mB = -1; } } a = Math.max(a, mA + .02); const n = 34, d = 7; S[1] += ((a - S[0]) * n * 3 - S[1] * d) * dt; S[0] += S[1] * dt; if (S[0] < mA) { S[0] = mA; S[1] = Math.max(0, S[1]); } b = Math.max(b, mB); S[3] += ((b - S[2]) * n * 2.2 - S[3] * d * .85) * dt; S[2] += S[3] * dt; if (S[2] < mB) { S[2] = mB; S[3] = Math.max(0, S[3]); }
      const ax = t1.set(-dz, 0, dx); setQ(`sk${i}a`, q1.setFromAxisAngle(ax, S[0]).multiply(q2.copy(QM.hips).slerp(iq.identity(), .5))); setQ(`sk${i}b`, q1.setFromAxisAngle(ax, S[2]).multiply(q2.identity())); }
    // ケープ
    for (let i = 0; i < 3; i++) { const S = cp[i], x = i - 1; const T = cl(lv.z * .16 + ac.z * .012 + Math.abs(omega) * .05 + .05 * gust * gust + st.chest * -.5, -.05, .8); S[1] += ((T - S[0]) * 90 - S[1] * 9) * dt; S[0] += S[1] * dt; setQ('cp' + i, q1.setFromAxisAngle(X, S[0] * (i === 1 ? 1 : .7)).multiply(q2.setFromAxisAngle(Z, x * .12 * S[0] + Math.sin(tt * 2.1 + i) * .012)).multiply(QM.chest)); }
    // 編み髪：頭ではなく重力に従い、遅れて揺れる
    for (let i = 0; i < 5; i++) { fk('br' + i); const S = br[i], w = [.35, .7, 1, 1.2, 1.35][i]; const Tx = cl(lv.z * .10 + ac.z * .018 + (co * .05 * walk), -.12, .7) * w, Tz = cl(-omega * .055 - lv.x * .1, -.8, .8) * w + Math.sin(ph) * .05 * walk * w + .03 * gust * Math.sin(tt * 1.9 + i * .6); S[1] += ((Math.max(Tx, -.04 + Math.max(0, -st.chest) * .8) - S[0]) * (70 - i * 8) - S[1] * 6) * dt; S[0] += S[1] * dt; S[3] += ((Tz - S[2]) * (60 - i * 7) - S[3] * 4.5) * dt; S[2] += S[3] * dt; const g = [.45, .85, 1, 1, 1][i]; q1.copy(QM.head).slerp(q2.setFromAxisAngle(Y, st.lookY * .35 * (1 - i * .18)), g); setQ('br' + i, q2.setFromAxisAngle(X, S[0]).multiply(iq.setFromAxisAngle(Z, S[2])).multiply(q1)); }
    mesh.position.copy(api.pos); mesh.rotation.y = yaw; api.chest.copy(PM.chest).add(api.pos); api.headP.copy(H.head).applyQuaternion(QM.chest); api.headP.set(api.pos.x + PM.head.x * c + (PM.head.z + .02) * s, api.pos.y + PM.head.y + .1, api.pos.z - PM.head.x * s + (PM.head.z + .02) * c);
  };
  api.setPose = p => { st.pose = p; }; return api;
}
