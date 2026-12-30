// 虹のしずく。すべり台の上に並び、姫と友だちが触れると後ろについて来て、最後は器へ飛びこむ。
import * as THREE from 'three';
import { TROUGH } from '../core/layout.js';
import { v as V, clamp, rng, smooth } from '../core/m.js';
import { baked } from '../core/baked.js';
import { HUE, U } from './tint.js';
import { patch } from '../core/patch.js';
const MAX = 150;
export class Drops {
  constructor(scene) {
    const m = new THREE.MeshStandardMaterial({ roughness: .1, envMapIntensity: 1.3, transparent: false }); patch(m, 'drop', { uniforms: { uTime: U.uTime }, vHead: 'varying float vY; varying vec3 vO;', vMain: 'vY = position.y; vO = position;', fHead: 'uniform float uTime; varying float vY; varying vec3 vO;', fEmis: 'totalEmissiveRadiance += diffuseColor.rgb*.30;', fEnd: `float nv = saturate(dot(normal,normalize(vViewPosition))); vec3 ir = .55+.45*cos(6.283*(nv*.9 + vY*2.4 + uTime*.18 + vec3(0.,.33,.67))); vec3 body = mix(diffuseColor.rgb*.85+.22, vec3(1.02,.99,1.03), smoothstep(-.03,.13,vY)); body = mix(body, diffuseColor.rgb*1.05, smoothstep(.0,-.12,vY)*.7); outgoingLight = mix(outgoingLight, body, .72); outgoingLight = mix(outgoingLight, ir*1.15, pow(1.-nv,1.1)*.85); vec2 sp = vec2(vO.x, vO.y+.03)*(1.-.0*nv); vec2 q = abs(sp)/.062; float st = pow(q.x,.62)+pow(q.y,.62); outgoingLight = mix(outgoingLight, vec3(1.2,1.16,1.02), smoothstep(1.,.72,st)*smoothstep(.0,.04,abs(vO.z)));` });
    const g = baked('drop'), gp = g.attributes.position; for (let i = 0; i < gp.count; i++) { const y = gp.getY(i), t = Math.max(0, (y - .01) / .115); gp.setXYZ(i, gp.getX(i) * (1 - .30 * Math.min(1, t)), y + .075 * t * t, gp.getZ(i) * (1 - .30 * Math.min(1, t))); } g.computeVertexNormals(); g.deleteAttribute('color'); this.m = new THREE.InstancedMesh(g, m, MAX); this.m.count = MAX; this.m.frustumCulled = false; this.m.castShadow = false; this.d = [...Array(MAX)].map(() => ({ on: 0 })); this.C = new THREE.Color(); for (let i = 0; i < MAX; i++) this.m.setColorAt(i, HUE[0]); scene.add(this.m); this.list = []; this.R = rng(21);
  }
  // 並べ方：ゆるい蛇行の帯＋ところどころに大きなしずく
  lay(track, hue, n, mix = false) {
    this.list = []; this.track = track; const a = 1.5, L = track.length - 1.6; this.wave = 1 + Math.round(track.length / 11); for (let i = 0; i < n && i < MAX; i++) { const u = (i + .5) / n, s = a + (L - a) * u, big = i % 9 === 5, ph = big ? (i % 18 === 5 ? .6 : -.6) * (hue % 2 || n < 21 ? -1 : 1) : Math.sin(u * Math.PI * 2 * this.wave * .75 + hue) * .62 * smooth(0, .08, u), f = track.at(s), up = V.norm(V.add(V.mul(f.n, Math.cos(ph)), V.mul(f.b, -Math.sin(ph)))), q = V.add(f.p, V.add(V.mul(f.n, TROUGH.r * (1 - Math.cos(ph))), V.mul(f.b, TROUGH.r * Math.sin(ph)))), h = mix ? i % 7 : hue; this.list.push({ s, ph, p: V.mad(q, up, .24), up, big, st: 0, t: -u * 1.1, hue: h, k: i, x: [0, 0, 0] }); } for (let i = 0; i < MAX; i++) this.m.setColorAt(i, HUE[this.list[i]?.hue ?? 0]); this.m.instanceColor.needsUpdate = true; this.m.count = this.list.length;
  }
  get left() { return this.list.filter(d => d.st === 0).length; } get carried() { return this.list.filter(d => d.st === 1).length; }
  // 触れたしずくを連れて行く。wide は大きなしずくに届く幅（友だちは0で、とれない）
  pick(s, ph, reach, wide, cb) { for (const d of this.list) if (d.st === 0 && d.t > 0 && Math.abs(d.s - s) < .5 && Math.abs(d.ph - ph) * TROUGH.r < (d.big ? wide : reach)) { d.st = 1; d.t = 0; d.x = d.p.slice(); d.from = d.p.slice(); cb(d); } }
  // 器へ順に飛ばす
  pour(mouth) { const c = this.list.filter(d => d.st === 1); c.forEach((d, i) => { d.st = 2; d.wait = .12 + i * Math.min(.06, 1.5 / c.length); d.t = 0; d.a = d.x.slice(); d.side = [(this.R() - .5) * 1.1, 1.5 + this.R() * 1.3, (this.R() - .5) * 1.1]; }); this.mouth = mouth; return c.length; }
  // 取り残し：その場ではじけて消える
  leave() { const c = this.list.filter(d => d.st === 0); for (const d of c) { d.st = 4; d.t = 0; } return c; }
  // follow(k): k番目が並ぶ、姫の後ろの位置
  update(dt, follow, onDrop) {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), t = U.uTime.value, up = new THREE.Vector3(0, 1, 0); let ci = 0;
    for (let i = 0; i < this.list.length; i++) {
      const d = this.list[i]; let s = 0, p = [0, -9, 0]; if (d) { d.t += dt; const base = d.big ? 1.75 : 1.12;
        if (d.st === 0) { const a = clamp(d.t / .45); s = base * (a <= 0 ? 0 : a * (1 + .6 * Math.sin(a * Math.PI))); const b = .045 * Math.sin(t * 3 + d.k * .7); p = V.mad(d.p, d.up, b); q.setFromUnitVectors(up, new THREE.Vector3(...d.up)); s *= 1 + .06 * Math.sin(t * 4 + d.k); }
        else if (d.st === 1) { const g = follow(ci++), k = 1 - Math.exp(-dt * (5 + 14 * Math.min(1, d.t * 1.6))); d.x = V.lerp(d.x, g, k); p = d.x; s = base * (.72 + .5 * Math.exp(-d.t * 5)); q.setFromAxisAngle(up, Math.sin(t + d.k) * .5); }
        else if (d.st === 2) { d.wait -= dt; if (d.wait > 0) { p = d.a; s = base * .72; } else { d.u = (d.u || 0) + dt / .62; const u = Math.min(1, d.u), e = u * u * (3 - 2 * u), m = this.mouth(); p = V.add(V.lerp(d.a, m, e), V.mul(d.side, Math.sin(Math.PI * u))); p[1] += Math.sin(Math.PI * u) * 1.0; s = base * (.72 + .35 * Math.sin(Math.PI * u)); if (u >= 1) { d.st = 3; onDrop(d); } } } else if (d.st === 4) { const u = Math.min(1, d.t / .35); s = base * (1 + u * .5) * (1 - u); p = V.mad(d.p, d.up, u * .3); } d.x = p; }
      M.compose(new THREE.Vector3(...p), q, new THREE.Vector3(s, s, s)); this.m.setMatrixAt(i, M);
    } this.m.instanceMatrix.needsUpdate = true;
  }
}
