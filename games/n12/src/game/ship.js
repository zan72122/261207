import * as THREE from 'three';
import { toy, add, glow, V3 } from './kit.js';
import { G, lin } from './mats.js';
import { DECK, SLOTS, MAST, stay, hull, ISLES } from './shared.js';
import { HC } from './crew.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, clamp, abs, ss, hypot, damp } from './util.js';
export const NB = 22, DECOS = ['palm', 'snow', 'mead', 'mush', 'volc'];
export class Ship {
  constructor(scene, water, fx) {
    this.water = water; this.fx = fx; const g = this.g = new THREE.Group(), b = this.b = new THREE.Group(); g.add(b); scene.add(g); this.x = 0; this.z = 0; this.ry = 0; this.spd = 0; this.y = .3; this.vy = 0; this.roll = 0; this.vr = 0; this.pitch = 0; this.vp = 0; this.W = 0; this.L = 0; this.list = 0; this.turn = 0; this.time = 0; this.rock = 0;
    this.hull = add(b, 'hull'); this.cabin = add(b, 'cabin', 0, DECK, 1.98); this.mast = add(b, 'mast', 0, 0, MAST.z); add(b, 'stay');
    this.boom = new THREE.Group(); this.boom.position.set(0, 2.62, MAST.z + .06); b.add(this.boom); add(this.boom, 'boom'); this.sail = add(this.boom, 'sail', 0, .05, .06, 0, 1, { cloth: [.10, 1.6, 1.2, 3.2] }); this.jib = add(b, 'jib', 0, 1.93, -3.93, 0, 1, { cloth: [.07, 1.8, 1.0, 3.6] }); this.up = 0; this.upT = 0; this.jibH = 0;
    this.bellG = new THREE.Group(); this.bellG.position.set(0, .78, -2.72); b.add(this.bellG); add(this.bellG, 'bellpost'); this.bellG.scale.setScalar(1.35); this.bell = new THREE.Group(); this.bell.position.set(0, .70, 0); this.bellG.add(this.bell); this.bellM = add(this.bell, 'bell', 0, -.34, 0, 0, 1.0); this.bs = 0; this.bv = 0; this.bellGlow = 0;
    add(b, 'anchor', 1.02, .28, -2.25, PI / 2 + .55, .85);
    // bulbs along the stay
    const bg = new THREE.SphereGeometry(.14, 20, 14); this.on = new Float32Array(NB); this.onT = new Float32Array(NB); this.bc = new Float32Array(NB * 3).fill(1); this.aOn = new THREE.InstancedBufferAttribute(this.on, 1); this.aBC = new THREE.InstancedBufferAttribute(this.bc, 3); bg.setAttribute('aOn', this.aOn); bg.setAttribute('aBC', this.aBC);
    this.bulbs = new THREE.InstancedMesh(bg, new THREE.ShaderMaterial({ uniforms: G, vertexShader: 'attribute float aOn; attribute vec3 aBC; varying vec3 n,w,c; varying float o; void main(){o=aOn;c=aBC;mat4 M=modelMatrix*instanceMatrix;n=mat3(M)*normal;vec4 p=M*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec3 n,w,c; varying float o; uniform vec3 uSunW,uTwi; uniform float uNight,uLit; void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float nv=max(dot(N,V),0.);vec3 g=c*(.45+.5*max(dot(N,uSunW),0.)); g+=pow(max(dot(reflect(-V,N),uSunW),0.),60.)*1.2+pow(1.-nv,3.)*.35; g*=mix(uTwi*2.2,vec3(1.),uLit); vec3 l=c*1.9+vec3(1.)*pow(nv,3.)*1.5; gl_FragColor=vec4(mix(g,l,o),1.);}' }), NB); this.bulbs.frustumCulled = false; this.bulbs.layers.enable(1); b.add(this.bulbs);
    this.bp = [...Array(NB)].map((_, i) => { const q = stay((i + .75) / (NB + .5)); return new V3(q[0], q[1] - .13, q[2]); }); this.halo = this.bp.map(p => { const h = glow(1.5); h.position.copy(p); h.visible = false; b.add(h); return h; }); this.nb = 0; const d = new THREE.Object3D; this.bp.forEach((p, i) => { d.position.copy(p); d.scale.setScalar(.0001); d.updateMatrix(); this.bulbs.setMatrixAt(i, d.matrix); }); this.bsz = new Float32Array(NB);
    // decorations received from the islands (two sets)
    this.deco = {}; this.spin = []; const mk = (id, lv, f) => { const q = new THREE.Group(); q.visible = false; f(q); b.add(q); (this.deco[id] ||= [])[lv] = q; q.s = 0; q.k = 0; };
    mk('palm', 0, q => add(q, 'd_palm1')); mk('snow', 0, q => { const s = add(q, 'd_snow1', 0, 5.42, MAST.z, 0, 1.15); this.star = s; q.hl = glow(3.2); q.hl.position.set(0, 5.42, MAST.z); q.hl.u.uC.value.set(.55, .9, 1.2); q.add(q.hl); });
    mk('mead', 0, q => { for (const [x, y, z, s] of [[1.22, .98, 1.55, 1], [-1.22, .98, 1.55, 1], [.98, 1.30, -1.72, .85], [-.98, 1.30, -1.72, .85]]) { const st = new THREE.Group(); st.position.set(x, y, z); q.add(st); const w = add(st, 'd_mead1', x > 0 ? .06 : -.06, .62, 0, x > 0 ? PI / 2 : -PI / 2, s * 1.05); this.spin.push(w); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .72, 8), POLE); pole.position.y = .28; pole.layers.enable(1); pole.castShadow = true; st.add(pole); } });
    mk('mush', 0, q => { this.lamps = [[1.33, .90, .55], [-1.33, .90, .55], [1.33, .92, -.62], [-1.33, .92, -.62], [1.12, 1.16, 2.35], [-1.12, 1.16, 2.35]].map(([x, y, z], i) => { add(q, 'd_mush1', x, y, z, i, .82); const h = glow(1.5); h.position.set(x, y + .3, z); h.u.uC.value.set(.75, .5, 1.25); q.add(h); return h; }); });
    mk('volc', 0, q => add(q, 'd_volc1', 0, .92, -3.62, 0, .95));
    mk('palm', 1, q => { this.parrot = add(q, 'd_palm2', 0, 2.72, 2.15, 0, 1.15); }); mk('snow', 1, q => { this.hang = [[.86, 1.24, 1.36], [-.86, 1.24, 1.36], [0, 1.50, -3.75]].map(([x, y, z]) => { const p = new THREE.Group(); p.position.set(x, y, z); q.add(p); add(p, 'd_snow2', 0, -.46, 0, 0, 1.0); const h = glow(1.7); h.position.y = -.26; h.u.uC.value.set(.4, .95, 1.2); p.add(h); return p; }); });
    mk('mead', 1, q => { this.flag = add(q, 'd_mead2', 0, 4.68, MAST.z + .05, 0, 1, { cloth: [.10, 3, 1.5, 6] }); }); mk('mush', 1, q => add(q, 'd_mush2')); mk('volc', 1, q => { this.ball = new THREE.Group(); this.ball.position.set(0, 3.5, 3.9); q.add(this.ball); add(this.ball, 'd_volc2', 0, 0, 0, 0, 1.05); this.rope = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1, 5), POLE); this.rope.layers.enable(1); q.add(this.rope); });
    // one pennant per island on the shrouds
    this.pen = DECOS.map((_, i) => [-1, 1].map(s => { const u = .16 + i * .155, p = add(b, 'pennant', s * lerp(1.26, 0, u), lerp(.74, 4.3, u), MAST.z - .35 * (1 - u), 0, 1.15, { cloth: [.07, 6, 2, 7] }); p.visible = false; p.s = 0; return p; }));
    this.key = 0; // extra warmth (climax)
  }
  forward(o = new V3) { return o.set(-sin(this.ry), 0, -cos(this.ry)); }
  local(p, o = new V3) { return o.copy(p).applyMatrix4(this.b.matrixWorld); }
  slotAnchor(i) { const s = SLOTS[i]; return new V3(s[0], s[2] ?? DECK, s[1]); }
  slotYaw(i) { const x = SLOTS[i][0]; return x > 0 ? PI / 2 : -PI / 2; }
  bump(x, z, w) { this.vy -= .75 * w; this.vr += -x * w * .75; this.vp += z * w * .10; const p = this.local(new V3(x > 0 ? 1.5 : -1.5, 0, z)); this.water.ripple(p.x, p.z, .55, -.10 * w); this.water.ripple(this.x, this.z, 1.7, .05 * w); this.water.paint(p.x, p.z, .9, 0, 0, 0, .55, .45); }
  ring(k = 1) { this.bv += 7 * k; }
  setBulb(i, hue, on, instant) { if (i >= NB) return; const c = HC[hue]; this.bc[i * 3] = c.r; this.bc[i * 3 + 1] = c.g; this.bc[i * 3 + 2] = c.b; this.aBC.needsUpdate = true; this.onT[i] = on; if (instant) this.on[i] = on; this.nb = max(this.nb, i + 1); this.halo[i].u.uC.value.copy(c); }
  addBulb(hue) { const i = this.nb; if (i >= NB) return -1; this.setBulb(i, hue, .0, true); return i; }
  clearBulbs() { this.nb = 0; this.onT.fill(0); }
  setDeco(id, lv, show, instant) { const q = this.deco[id]?.[lv]; if (!q) return; q.k = show ? 1 : 0; if (instant) q.s = q.k; if (show) q.visible = true; }
  setPennant(i, c, instant) { for (const p of this.pen[i]) { p.visible = true; if (instant) p.s = 1; p.mats.forEach(m => { m.u.uTintC.value.set(c); m.u.uTintK.value = 1; }); } }
  clearPennants() { for (const q of this.pen) for (const p of q) { p.visible = false; p.s = 0; } }
  update(dt, t) {
    const w = this.water, L = this.L += (clamp(this.W / 10.5) - this.L) * (1 - exp(-dt * 3)), c = cos(this.ry), s = sin(this.ry), at = (lx, lz) => w.height(this.x + lx * c + lz * s, this.z - lx * s + lz * c, t);
    const hB = at(0, -2.2), hS = at(0, 2.2), hP = at(-1.1, 0), hR = at(1.1, 0), av = (hB + hS + hP + hR) / 4, light = (1 - L) * (1 - .92 * w.calm(this.x, this.z));
    const ty = lerp(.32, -.15, L) + av * lerp(1, .82, L), k = lerp(22, 12, L), d = lerp(1.7, 4.6, L); this.vy += ((ty - this.y) * k - this.vy * d) * dt; this.y += this.vy * dt;
    const tr = (hP - hR) / 2.2 * -1 * lerp(1.15, .30, L) + this.list * .055 * lerp(1.3, .55, L) + light * light * .075 * sin(t * 1.75) * (this.still ? .6 : 1) + this.rock * .17 * sin(t * 1.45) + this.turn * .10 + this.up * .035 * lerp(1, .4, L), kr = lerp(15, 9, L), dr = lerp(.75, 4.2, L); this.vr += ((-tr - this.roll) * kr - this.vr * dr) * dt; this.roll += this.vr * dt;
    const tp = (hB - hS) / 4.4 * lerp(1, .55, L) + light * light * .022 * sin(t * 1.3 + 1) + this.spd * .006 + this.rock * .055 * sin(t * 1.12 + .7); this.vp += ((tp - this.pitch) * 14 - this.vp * lerp(1.2, 4, L)) * dt; this.pitch += this.vp * dt; this.roll = clamp(this.roll, -.34, .34);
    this.g.position.set(this.x, 0, this.z); this.g.rotation.y = this.ry; this.b.position.y = this.y; this.b.rotation.set(this.pitch, 0, this.roll); this.g.updateMatrixWorld(true);
    // sails: hoist, swing, breathe
    this.up += (this.upT - this.up) * (1 - exp(-dt * 1.7)); const u = this.up; this.sail.scale.set(1, .07 + .93 * u, .96 + .04 * u); this.jib.visible = u > .04; this.jib.scale.set(1, max(.02, u), max(.02, .25 + .75 * u)); this.jib.position.y = 1.93; this.boom.rotation.order = 'YXZ'; this.boom.rotation.y = -((.10 + .22) * u + this.turn * .35 + .03 * u * sin(t * .8)); this.boom.rotation.x = -(1 - ss(0, .55, u)) * 1.42; this.jib.rotation.y = -(.12 * u + this.turn * .15);
    this.bv += (-this.bs * 60 - this.bv * 1.4) * dt; this.bs += this.bv * dt; this.bell.rotation.x = clamp(this.bs, -1.1, 1.1) - this.pitch; this.bellM.emis(WARM, this.bellGlow * (.5 + .5 * sin(t * 4.5)));
    // bulbs
    const D = _d; let ch = false; if (this.log2) this.log2(); for (let i = 0; i < NB; i++) { const z = i < this.nb ? 1 : 0; if (abs(this.bsz[i] - z) > .002) { this.bsz[i] = damp(this.bsz[i], z, 7, dt); D.position.copy(this.bp[i]); D.scale.setScalar(max(.0001, this.bsz[i])); D.updateMatrix(); this.bulbs.setMatrixAt(i, D.matrix); ch = true; } this.on[i] = damp(this.on[i], this.onT[i], 6, dt); const h = this.halo[i]; h.visible = this.on[i] > .02; if (h.visible) h.u.uK.value = this.on[i] * (.40 + .06 * sin(t * 3 + i * 1.7)) * (.45 + .55 * G.uNight.value) + (h.fl = (h.fl || 0) * exp(-dt * 4)); } if (ch) this.bulbs.instanceMatrix.needsUpdate = true; this.aOn.needsUpdate = true;
    for (const id in this.deco) for (const q of this.deco[id]) { if (!q) continue; if (abs(q.s - q.k) > .001) { q.v = (q.v || 0) + ((q.k - q.s) * 90 - (q.v || 0) * 9) * dt; q.s += q.v * dt; if (q.k === 0 && q.s < .02) { q.s = 0; q.visible = false; } } q.scale.setScalar(max(.001, q.s)); }
    for (const q of this.pen) for (const p of q) if (p.visible && p.s < 1) { p.s = min(1, p.s + dt * 2); p.scale.setScalar(1.15 * p.s); }
    const wind = 1.2 + this.spd * .9; this.spin.forEach((w, i) => w.rotation.z -= dt * wind * (1 + i * .13)); if (this.star) { this.star.rotation.y = t * .6; const q = this.deco.snow[0]; q.hl.u.uK.value = (.10 + .75 * G.uNight.value) * this.glowK(); } if (this.lamps) this.lamps.forEach((h, i) => h.u.uK.value = (.03 + .55 * G.uNight.value * (.9 + .1 * sin(t * 3 + i))) * this.glowK()); if (this.hang) this.hang.forEach((p, i) => { p.rotation.z = -this.roll + .1 * sin(t * 1.9 + i); p.rotation.x = -this.pitch; p.children[1].u.uK.value = (.05 + .6 * G.uNight.value) * this.glowK(); });
    if (this.ball) { const q = this.ball; q.position.set(-2.0 + .35 * sin(t * .5), 4.35 + .18 * sin(t * .9), 4.2 + .25 * sin(t * .37)); q.rotation.y = t * .15; const a = _a.set(0, 1.45, 2.95), b2 = _b.copy(q.position); b2.y += .1; this.rope.position.lerpVectors(a, b2, .5); this.rope.scale.y = a.distanceTo(b2); this.rope.quaternion.setFromUnitVectors(_u.set(0, 1, 0), b2.sub(a).normalize()); } if (this.parrot) { this.parrot.position.y = 2.70 + .04 * abs(sin(t * 4)); this.parrot.position.x = -sin(this.boom.rotation.y) * -2.2; this.parrot.rotation.y = .5 * sin(t * .7) + PI; }
    // wake
    const sp = this.spd; if (sp > .4) { const f = _a.copy(this.forward(_b)); this.wk = (this.wk || 0) + dt * sp; if (this.wk > .30) { this.wk = 0; const k = min(1, sp / 5); for (const q of [-1, 1]) { const bx = this.x + f.x * 2.6 - f.z * q * .75, bz = this.z + f.z * 2.6 + f.x * q * .75; w.paint(bx, bz, .42, 0, 0, 0, .62 * k); w.ripple(bx, bz, .45, .055 * k); const mx = this.x - f.x * .4 - f.z * q * 1.32, mz = this.z - f.z * .4 + f.x * q * 1.32; w.paint(mx, mz, .30, 0, 0, 0, .42 * k); } w.paint(this.x - f.x * 3.0, this.z - f.z * 3.0, .85, 0, 0, 0, .78 * k); w.ripple(this.x - f.x * 3, this.z - f.z * 3, .7, -.05 * k); } if (rnd() < dt * sp * 5) { const q = rnd() < .5 ? -1 : 1, p = this.local(_a.set(q * .35, -this.y + .1, -3.1)); this.fx.drop(p.x, p.y, p.z, (-f.z * q) * rnd(.5, 1.3) + f.x * sp * .5, rnd(.8, 1.7), (f.x * q) * rnd(.5, 1.3) + f.z * sp * .5); } }
    else if (rnd() < dt * 1.2) w.ripple(this.x, this.z, 1.6, .012 + .02 * abs(this.vr));
  }
  glowK() { return this.gk ?? 1; }
}
const POLE = new THREE.MeshStandardMaterial({ color: 0xfff4e4, roughness: .6 }), WARM = lin(0xffd070), _d = new THREE.Object3D, _a = new V3, _b = new V3, _u = new V3;
