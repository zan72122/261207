// 追いかけるカメラ: ドラッグで自由に見回せる。歩いている間だけ、ゆっくり背中側へ回る。柱や壁に入らない
import { cl } from './gl.js';
export function buildCam(G) {
  const C = { yaw: Math.PI, pitch: .10, vy: 0, vp: 0, d: 3.7, dc: 3.7, hold: 0, tx: 0, ty: 1.2, tz: 0, cine: null, first: true, zoom: 1 }, W = a => Math.atan2(Math.sin(a), Math.cos(a));
  C.drag = (dx, dy) => { const k = 2.6 / Math.min(innerWidth, innerHeight * 1.4); C.vy = -dx * k; C.vp = dy * k * .7; C.yaw += C.vy; C.pitch = cl(C.pitch + C.vp, -.34, .74); C.hold = 3.2; C.cine = null; };
  /* 見せ場: 指で動かすとすぐ手放す */ C.look = (x, y, z, d, t, side = .55) => { const A = G.actor, a = Math.atan2(x - A.x, z - A.z); C.cine = { x, y, z, d, t, yaw: a + side * (Math.sin(C.yaw - a) >= 0 ? 1 : -1) }; };
  const clear = (px, pz, x, z, y) => { let d = 9; for (const c of G.solids) { if (c.off || y > (c.h ?? 9)) continue; d = Math.min(d, Math.hypot(x - c.x, z - c.z) - c.r); } return d; };
  /* 桜の枝の中にカメラを入れない（姫が木の下にいる時は、低い目線で見上げる） */ const crown = (x, y, z) => { const T_ = G.tree; if (!T_ || !T_.on || T_.g < .4) return false; const u = Math.hypot(x - T_.x, z - T_.z) / 1.62, w = (y - T_.y - 2.0) / 1.02; return u * u + w * w < 1; };
  C.step = dt => { const A = G.actor, c = C.cine; let tx = A.x, ty = 1.22 + (A.y || 0), tz = A.z, want = C.d; if (!C.dragging) { C.yaw += C.vy * Math.exp(-dt * 6) * (C.vy ? 1 : 0); C.vy *= Math.exp(-dt * 6); C.vp *= Math.exp(-dt * 7); C.pitch = cl(C.pitch + C.vp, -.34, .74); if (Math.abs(C.vy) < 1e-4) C.vy = 0; }
    C.hold -= dt; if (c) { c.t -= dt; const w = .5; tx = A.x * (1 - w) + c.x * w; tz = A.z * (1 - w) + c.z * w; ty = 1.15 * (1 - w) + c.y * w; want = c.d; C.yaw += W(c.yaw - C.yaw) * Math.min(1, dt * .9); C.pitch += (.08 - C.pitch) * Math.min(1, dt * .8); if (c.t < 0) C.cine = null; }
    else if (C.hold < 0 && A.speed > .3) { const e = W(A.yaw - C.yaw), s = Math.abs(e) > 2.5 ? 0 : 1; C.yaw += e * Math.min(1, dt * .62) * s; C.pitch += (.13 - C.pitch) * Math.min(1, dt * .5); }
    const k = C.first ? 1 : 1 - Math.exp(-dt * (c ? 1.6 : 5)); C.tx += (tx - C.tx) * k; C.ty += (ty - C.ty) * k; C.tz += (tz - C.tz) * k; C.first = false;
    { const o = c ? 0 : .26; /* 行く先が見えるよう、人物を少し左に置く */ C.off = (C.off || 0) + (o - (C.off || 0)) * Math.min(1, dt * 1.5); } const ox = -Math.cos(C.yaw) * C.off, oz = Math.sin(C.yaw) * C.off, cp = Math.cos(C.pitch), sp = Math.sin(C.pitch), dx = -Math.sin(C.yaw) * cp, dz = -Math.cos(C.yaw) * cp, dy = sp; let d = want; const Tr = G.tree, under = Tr && Tr.on && Math.hypot(C.tx - Tr.x, C.tz - Tr.z) < 1.75; if (under && C.hold < 0 && !c) C.pitch += (-.10 - C.pitch) * Math.min(1, dt * 1.2);
    /* 後ろに物があれば近づく */ for (let q = .9; q <= want + .01; q += .12) { const x = C.tx + ox + dx * q, z = C.tz + oz + dz * q, y = C.ty + .25 + dy * q; if (x < -4.25 || x > 4.75 || z < -6.05 || z > 6.55 || y > 3.9 || !under && crown(x, y, z) || clear(0, 0, x, z, y) < .16) { d = Math.max(.9, q - .14); break; } }
    C.dc += (d - C.dc) * Math.min(1, dt * (d < C.dc ? 9 : 1.6)); const q = Math.min(C.dc, want); const y = Math.max(G.ground.floorAt(cl(C.tx + dx * q, -5, 5), cl(C.tz + dz * q, -6.5, 7)) + .28, C.ty + .25 + dy * q); G.camera.position.set(C.tx + ox + dx * q, y, C.tz + oz + dz * q); const h = .10 + .16 * (1 - q / Math.max(want, 1)); G.camera.lookAt(C.tx + ox - dx * .6, C.ty + h - (q < 1.6 ? (1.6 - q) * -.12 : 0) - dy * .25, C.tz + oz - dz * .6); G.camera.updateMatrixWorld(); };
  return C;
}
