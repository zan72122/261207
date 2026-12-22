import * as THREE from 'three';
import { loadObj, applyTargets, Rig, subdivide, triangulate, computeNormals, compact } from './lib/mh.mjs';
import { writePack } from './lib/pack.mjs';
import { targets, face, expression, closeLips } from './recipe.mjs';
import { poseBody, gazeDirs } from './pose.mjs'; import { asym } from './lib/asym.mjs';
const { v, groups } = loadObj(); applyTargets(v, targets); applyTargets(v, face); applyTargets(v, expression);
// 床を y=0 に
let mn = 1e9; for (const f of groups.body) for (const i of f) mn = Math.min(mn, v[i * 3 + 1]); for (let i = 1; i < v.length; i += 3) v[i] -= mn;
closeLips(v);
const rig = new Rig(v, groups); console.log('height', Math.max(...groups.body.flat().map(i => v[i * 3 + 1])).toFixed(3));
poseBody(rig); const p = rig.skin(v);
{ const q = new THREE.Quaternion().setFromRotationMatrix(rig.G.head); for (let i = 0; i < v.length; i += 3) { const d = new THREE.Vector3(...asym(v[i], v[i + 1], v[i + 2])); if (d.lengthSq() < 1e-14) continue; d.applyQuaternion(q); p[i] += d.x; p[i + 1] += d.y; p[i + 2] += d.z; } }
const sub = (faces, n) => { let c = compact([{ a: Float64Array.from(p), n: 3 }, { a: v, n: 3 }], faces); let chans = c.chans, F = c.faces; for (let i = 0; i < n; i++) ({ chans, faces: F } = subdivide(chans, F)); const idx = triangulate(F); const nn = computeNormals(chans[0].a, idx); return { pos: chans[0].a, rest: chans[1].a, nor: nn, idx }; };
const toMesh = (m, meta = {}) => ({ attrs: { pos: { a: m.pos, n: 3, q: 'q16' }, rest: { a: m.rest, n: 3, q: 'q16' }, nor: { a: m.nor, n: 3, q: 'n16' }, ...(m.mask ? { mask: { a: m.mask, n: 4, q: 'u8' } } : {}), idx: { a: m.idx, q: 'u32' } }, meta });
const gauss = (d, r) => Math.exp(-((d / r) ** 2)); const V3 = (a, i) => new THREE.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
// マスク: x=血色(指先・関節・肘) y=爪 z=頭皮 w=耳
const masks = (m) => { const n = m.rest.length / 3, o = new Float32Array(n * 4); const rn = computeNormals(m.rest, m.idx); const tips = [], kn = [], nail = [], cre = [];
  for (const s of ['L', 'R']) { const up = new THREE.Vector3(); for (let f = 1; f <= 5; f++) { const a = rig.head[`finger${f}-1.${s}`], b = rig.head[`finger${f}-2.${s}`], c = rig.head[`finger${f}-3.${s}`], t = rig.tail[`finger${f}-3.${s}`]; tips.push(t); kn.push(a, b, c); cre.push({ o: b, d: c.clone().sub(a).normalize(), f, s, k: 1 }, { o: c, d: t.clone().sub(b).normalize(), f, s, k: .8 }); if (f > 1) cre.push({ o: a, d: b.clone().sub(a).normalize(), f, s, k: .45 }); nail.push({ c, t, d: t.clone().sub(c).normalize(), len: t.distanceTo(c), f, s }); } kn.push(rig.head[`lowerarm01.${s}`]); }
  // 手の甲方向: 指2-5付け根の並びと指方向の外積
  const dors = {}; for (const s of ['L', 'R']) { const a = rig.head[`finger2-1.${s}`], b = rig.head[`finger5-1.${s}`], c = rig.tail[`finger3-3.${s}`]; const d = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); dors[s] = s === 'L' ? d.negate() : d; if (dors[s].y < 0) dors[s].negate(); }
  for (let i = 0; i < n; i++) { const p = V3(m.rest, i); let r = 0; if (Math.abs(p.x) > .3) { for (const t of tips) r = Math.max(r, gauss(p.distanceTo(t), .014) * .9); for (const k of kn) r = Math.max(r, gauss(p.distanceTo(k), .011) * .6);
      for (const q of nail) { const e = p.clone().sub(q.t); if (e.lengthSq() > .0009) continue; const along = -e.dot(q.d); const nn = V3(rn, i); let dd = dors[q.s].clone(); if (q.f === 1) dd = new THREE.Vector3(q.s === 'L' ? -.35 : .35, .55, .75).normalize(); dd.addScaledVector(q.d, -dd.dot(q.d)).normalize(); const up = nn.dot(dd); const side = e.clone().addScaledVector(q.d, along); const lat = side.clone().addScaledVector(dd, -side.dot(dd)).length(); if (along > -.006 && along < .0125 && up > .45 && lat < .0065) o[i * 4 + 1] = 1; } }
    // 関節のしわ: z=関節からの軸方向距離(±12mm), w=背側(>.5)/掌側(<.5)の強さ
    o[i * 4 + 2] = .5; o[i * 4 + 3] = .5; if (Math.abs(p.x) > .3) { let best = 0; const nn = V3(rn, i); for (const q of cre) { const e = p.clone().sub(q.o); const al = e.dot(q.d); if (Math.abs(al) > .012) continue; const rad = Math.sqrt(Math.max(0, e.lengthSq() - al * al)); if (rad > .0125) continue; let dd = dors[q.s].clone(); if (q.f === 1) dd = new THREE.Vector3(q.s === 'L' ? -.35 : .35, .55, .75).normalize(); dd.addScaledVector(q.d, -dd.dot(q.d)).normalize(); const up = nn.dot(dd); const w = q.k * gauss(al, .0062) * Math.min(1, Math.abs(up) * 1.6); if (w > best) { best = w; o[i * 4 + 2] = .5 + al / .024; o[i * 4 + 3] = .5 + .5 * Math.sign(up) * w; } } }
    o[i * 4] = r; } return o; };
const J = {}; rig.solve(); for (const n of rig.names) { const h = rig.head[n].clone().applyMatrix4(rig.G[n]), t = rig.tail[n].clone().applyMatrix4(rig.G[n]); J[n] = { h: h.toArray(), t: t.toArray(), rh: rig.head[n].toArray(), rt: rig.tail[n].toArray(), q: new THREE.Quaternion().setFromRotationMatrix(rig.G[n]).toArray() }; }
// まつげの生え際: ヘルパー板の眼球側の縁
const lash = {}; for (const [k, s] of [['l', 'L'], ['r', 'R']]) for (const w of [1, 2]) { const vs = [...new Set(groups[`helper-${k}-eyelashes-${w}`].flat())]; const c = V3(p, 0).fromArray(J[`eye.${s}`].h); const q = vs.map(i => V3(p, i)).map(a => ({ a, d: a.distanceTo(c), t: Math.atan2(a.y - c.y, a.x - c.x) })); const dm = q.map(e => e.d).sort((a, b) => a - b)[Math.floor(q.length * .5)]; lash[s + w] = q.filter(e => e.d <= dm).sort((a, b) => a.a.x - b.a.x).map(e => e.a.toArray()); console.log('lash', s + w, lash[s + w].length, 'y', (lash[s + w].reduce((u, e) => u + e[1], 0) / lash[s + w].length - c.y).toFixed(4)); }
// 衝突用の全身(配布しない)と、表示用(ドレスで隠れる胴・脚は持たない)
writePack('.cache/collide.bin', { body: { attrs: { pos: { a: Float32Array.from(sub(groups.body, 1).pos), n: 3 }, rest: { a: Float32Array.from(sub(groups.body, 1).rest), n: 3 }, idx: { a: sub(groups.body, 1).idx, q: 'u32' } }, meta: { joints: J, gaze: gazeDirs(rig), lash } } });
const vis = (f) => { let y = 0, x = 0; for (const i of f) { y += v[i * 3 + 1] / f.length; x += Math.abs(v[i * 3]) / f.length; } return y > 1.235 || (x > .185 && y > .8); };
const L = +(process.argv[2] || 2); const body = sub(groups.body.filter(vis), L); body.mask = masks(body);
writePack('public/body.bin', { body: toMesh(body, { joints: J, gaze: gazeDirs(rig) }), eyeHelperL: toMesh(sub(groups['helper-l-eye'], 1)), eyeHelperR: toMesh(sub(groups['helper-r-eye'], 1)) });
