import * as T from 'three';
import { ok } from './color.js';
const sph = new T.SphereGeometry(1, 28, 20), cap = new T.CapsuleGeometry(1, 1.6, 8, 18), cone = new T.ConeGeometry(1, 1.4, 20);
const mats = new Map();
const mat = (L, C, H, r = .82) => { const k = [L, C, H, r].join(); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: ok(L, C, H), roughness: r, envMapIntensity: .7 })); return mats.get(k); };
export const KINDS = {
  bunny: { fur: [.93, .022, 70], belly: [.97, .012, 80], inner: [.84, .075, 15], ear: 'long', wear: [.66, .16, 25] },
  cat: { fur: [.80, .12, 66], belly: [.95, .03, 80], inner: [.83, .08, 20], ear: 'tri', wear: [.62, .11, 205] },
  bear: { fur: [.60, .075, 58], belly: [.84, .05, 75], inner: [.78, .06, 60], ear: 'round', wear: [.80, .14, 88] },
  mouse: { fur: [.76, .022, 275], belly: [.93, .012, 280], inner: [.83, .08, 5], ear: 'big', wear: [.70, .14, 340] },
  chick: { fur: [.90, .13, 95], belly: [.95, .07, 98], inner: [.75, .16, 60], ear: 'tuft', wear: [.68, .12, 155] },
  fox: { fur: [.70, .155, 48], belly: [.95, .02, 75], inner: [.40, .05, 40], ear: 'tri', wear: [.60, .13, 285] },
};
export function makeAnimal(kind) {
  const K = KINDS[kind], g = new T.Group(), body = new T.Group(), head = new T.Group(); g.add(body); body.add(head);
  const add = (p, geo, m, x, y, z, sx, sy = sx, sz = sx, rx = 0, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, 0, rz); o.castShadow = true; p.add(o); return o; };
  const fur = mat(...K.fur), belly = mat(...K.belly), inner = mat(...K.inner), dark = mat(.24, .035, 40, .18), shine = new T.MeshBasicMaterial({ color: ok(.985, .01, 90) }), wear = mat(...K.wear, .7);
  // からだ
  add(body, sph, fur, 0, .19, 0, .165, .185, .15); add(body, sph, belly, 0, .175, .035, .125, .145, .13);
  const arms = [-1, 1].map(s => add(body, cap, fur, s * .15, .215, .045, .042, .042, .042, .5, s * .55));
  const feet = [-1, 1].map(s => add(body, sph, kind === 'chick' ? inner : fur, s * .08, .035, .05, .062, .042, .09));
  const tail = kind === 'bunny' ? add(body, sph, belly, 0, .16, -.16, .065) : kind === 'bear' ? add(body, sph, fur, 0, .15, -.15, .045) : kind === 'chick' ? add(body, sph, fur, 0, .2, -.16, .07, .05, .08) : add(body, cap, fur, 0, .2, -.2, kind === 'mouse' ? .018 : .04, kind === 'fox' ? .075 : .06, kind === 'mouse' ? .018 : .04, -.9);
  if (kind === 'fox') add(body, sph, belly, 0, .31, -.29, .045, .055, .045);
  // えりまき
  const scarf = new T.Mesh(new T.TorusGeometry(.118, .034, 10, 26), wear); scarf.position.set(0, .335, .008); scarf.rotation.x = Math.PI / 2 - .08; scarf.castShadow = true; body.add(scarf);
  add(body, cap, wear, .07, .27, .125, .03, .032, .014, -.1, .22);
  // あたま
  head.position.set(0, .5, .01);
  add(head, sph, fur, 0, 0, 0, .222, .195, .195);
  add(head, sph, belly, 0, -.06, .115, .105, .075, .09);
  const eyes = [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * .088, .008, .172); add(e, sph, dark, 0, 0, 0, .031, .039, .018); const h = add(e, sph, shine, .009, .014, .014, .011); h.castShadow = false; const h2 = add(e, sph, shine, -.009, -.012, .0145, .0055); h2.castShadow = false; head.add(e); return e; });
  [-1, 1].forEach(s => { const c = add(head, sph, mat(.80, .1, 18), s * .145, -.055, .135, .034, .021, .016); c.castShadow = false; });
  if (kind === 'chick') add(head, cone, mat(.76, .16, 58, .5), 0, -.035, .205, .036, .046, .03, Math.PI / 2);
  else { add(head, sph, kind === 'bear' || kind === 'fox' ? dark : mat(.70, .12, 12, .4), 0, -.03, .2, .022, .016, .014); }
  if (kind === 'fox') add(head, cap, belly, 0, -.05, .16, .05, .03, .05, Math.PI / 2);
  const ears = [-1, 1].map(s => {
    const e = new T.Group(); head.add(e);
    if (K.ear === 'long') { e.position.set(s * .085, .15, -.01); e.rotation.z = -s * .17; add(e, cap, fur, 0, .145, 0, .05, .088, .034); add(e, cap, inner, 0, .145, .022, .029, .068, .018); }
    if (K.ear === 'tri') { e.position.set(s * .125, .15, 0); e.rotation.z = -s * .38; add(e, cone, fur, 0, .045, 0, .075, .1, .045); add(e, cone, inner, 0, .035, .018, .048, .072, .034); }
    if (K.ear === 'round') { e.position.set(s * .15, .145, 0); add(e, sph, fur, 0, 0, 0, .07, .07, .04); add(e, sph, inner, 0, -.003, .022, .043, .043, .026); }
    if (K.ear === 'big') { e.position.set(s * .19, .14, -.02); add(e, sph, fur, 0, 0, 0, .11, .11, .032); add(e, sph, inner, 0, 0, .018, .08, .08, .022); }
    if (K.ear === 'tuft') { e.position.set(s * .02, .19, 0); e.rotation.z = -s * .4; add(e, cap, fur, 0, .02, 0, .016, .03, .016); }
    return e;
  });
  g.userData = { body, head, eyes, ears, arms, feet, tail, kind, blink: 1 + Math.random() * 3, phase: Math.random() * 9 };
  return g;
}
// 立っているだけでも生きている: 呼吸・まばたき・耳
export function idle(a, t, dt, cheer = 0) {
  const u = a.userData, p = t + u.phase;
  u.blink -= dt; if (u.blink < -.13) u.blink = 1.6 + Math.random() * 3.5;
  const e = u.blink < 0 ? .12 : 1; u.eyes.forEach(q => q.scale.y = e);
  const br = Math.sin(p * 2.6) * .02;
  u.body.scale.set(1 - br * .5, 1 + br, 1 - br * .5);
  u.head.rotation.z = Math.sin(p * .9) * .06; u.head.rotation.x = Math.sin(p * .6) * .04;
  u.ears.forEach((q, i) => { q.rotation.x = Math.max(0, Math.sin(p * 1.3 + i * 2.2) - .86) * 2.4 - .02; });
  const w = cheer ? Math.sin(p * 13) * .5 - 2.2 : .5 + Math.sin(p * 2.6) * .04;
  u.arms.forEach((q, i) => { q.rotation.x = cheer ? 0 : w; q.rotation.z = (i ? 1 : -1) * (cheer ? 2.3 + Math.sin(p * 12 + i) * .3 : .55); q.position.y = cheer ? .3 : .215; });
}
