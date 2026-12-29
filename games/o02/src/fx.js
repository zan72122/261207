import { ShaderMaterial, AdditiveBlending, PlaneGeometry, InstancedMesh, SphereGeometry, MeshStandardMaterial, MeshBasicMaterial, Shape, ExtrudeGeometry, ShapeGeometry, RingGeometry, DoubleSide, Color, Matrix4, Quaternion, Vector3, Euler, BufferGeometry, BufferAttribute, Mesh, CylinderGeometry, DynamicDrawUsage } from 'three';
import { TAU, clamp, mix, ss, hyp, rnd, Builder, trs, V3 } from './util.js';
import { albumen } from './mats.js';
import { ground } from './world.js';

const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), E = new Euler(), C = new Color(), D = new Vector3(), UP = new Vector3(0, 1, 0);
const starShape = (n = 5, a = 1, b = 0.48) => { const s = new Shape(); for (let i = 0; i <= n * 2; i++) { const r = i % 2 ? b : a, t = (i / (n * 2)) * TAU + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } return s; };
const heartShape = () => { const s = new Shape(); s.moveTo(0, -0.95); s.bezierCurveTo(-1.6, 0.15, -0.85, 1.25, 0, 0.45); s.bezierCurveTo(0.85, 1.25, 1.6, 0.15, 0, -0.95); return s; };
const ext = (s, d = 0.25, b = 0.14) => { const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };

export class Fx {
  constructor(scene) {
    this.T = {}; const std = (o) => new MeshStandardMaterial({ roughness: 0.35, ...o }); const def = (k, g, m, cap, o = {}) => { const im = new InstancedMesh(g, m, cap); im.frustumCulled = false; im.castShadow = !!o.cast; im.instanceMatrix.setUsage(DynamicDrawUsage); im.count = 0; for (let i = 0; i < cap; i++) im.setColorAt(i, C.setHex(0xffffff)); im.renderOrder = o.ro || 0; scene.add(im); this.T[k] = { im, cap, L: [], ...o }; };
    def('white', new SphereGeometry(1, 12, 9), std({ roughness: 0.08, color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.16 }), 70, { cast: true, str: 1 });
    def('water', new SphereGeometry(1, 10, 8), std({ roughness: 0.05, color: 0x9be4f7, emissive: 0x6fd0ee, emissiveIntensity: 0.3 }), 80, { str: 1 });
    def('star', ext(starShape()), std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 }), 110, { emi: 1 });
    def('heart', ext(heartShape()), std({ emissive: 0xff5577, emissiveIntensity: 0.2 }), 40);
    { const n = new Builder(); n.add(new SphereGeometry(0.36, 12, 8), trs([-0.24, -0.6, 0], [0, 0, 0.35], [1.15, 0.85, 0.7]), 0xffffff); n.add(new CylinderGeometry(0.075, 0.075, 1.3, 6), trs([0.12, 0.05, 0]), 0xffffff); n.add(new SphereGeometry(0.3, 10, 6), trs([0.32, 0.5, 0], [0, 0, -0.8], [1.1, 0.35, 0.4]), 0xffffff); def('note', n.geo(), std({ emissive: 0xffffff, emissiveIntensity: 0.12 }), 40); }
    { const s = new Shape(); s.moveTo(0, -1); s.quadraticCurveTo(-0.62, 0, 0, 1.1); s.quadraticCurveTo(0.62, 0, 0, -1); const g = new ShapeGeometry(s, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.3 * p.getY(i) ** 2 + Math.abs(p.getX(i)) * 0.3); g.computeVertexNormals(); def('feather', g, std({ side: DoubleSide, roughness: 0.9, color: 0xfffaf0 }), 60, { flut: 1 }); def('petal', g, std({ side: DoubleSide, roughness: 0.7 }), 190, { flut: 1 }); }
    { const s = new Shape(); s.absellipse(0, 0, 0.8, 0.8, 0, TAU); const r = new Shape(); r.moveTo(-0.55, -0.9); r.lineTo(0.55, -0.9); r.lineTo(0.55, 0.9); r.lineTo(-0.55, 0.9); const curl = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.35 * p.getY(i) ** 2); g.computeVertexNormals(); return g; }; def('conf', curl(new ShapeGeometry(r, 4)), std({ side: DoubleSide, roughness: 0.45 }), 120, { flut: 1, cast: true }); def('dot', curl(new ShapeGeometry(s, 10)), std({ side: DoubleSide, roughness: 0.45 }), 80, { flut: 1, cast: true }); }
    def('puff', new SphereGeometry(1, 14, 10), std({ roughness: 1, transparent: true, opacity: 0.5, depthWrite: false, emissive: 0xffffff, emissiveIntensity: 0.25 }), 60, { ro: 3 });
    { const g = new RingGeometry(0.86, 1, 56); g.rotateX(-Math.PI / 2); def('ring', g, new MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false }), 16, { ro: 2, flat: 1 }); }
    // 光の筋
    this.rayM = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 }, c: { value: new Color(0xffd98a) } }, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: /*glsl*/`varying vec2 q;uniform float t,k;uniform vec3 c;void main(){float r=length(q),a=atan(q.y,q.x);float s=.5+.5*sin(a*9.+t*.7)*sin(a*5.-t*.5+1.);float v=(smoothstep(.35,1.,s)*.75+.35*exp(-r*5.))*smoothstep(1.,.12,r)*k;gl_FragColor=vec4(c*v,v);}` });
    this.ray = new Mesh(new PlaneGeometry(1, 1), this.rayM); this.ray.visible = false; this.ray.renderOrder = 4; scene.add(this.ray); this.rk = 0; this.rt = 0;
    this.crowns = []; this.cg = albumen(); for (let i = 0; i < 2; i++) this.crowns.push(new Crown(scene, this.cg));
  }
  add(k, x, y, z, o = {}) { const t = this.T[k]; if (t.L.length >= t.cap) t.L.shift(); t.L.push({ x, y, z, vx: 0, vy: 0, vz: 0, s: 0.1, life: 1, t: 0, g: 9, drag: 0, grow: 0, col: 0xffffff, a: rnd(TAU), b: rnd(TAU), spin: rnd(-6, 6), floor: 0, ph: rnd(TAU), ...o }); }
  burst(k, x, y, z, n, sp, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(TAU), e = rnd(o.lo ?? 0.2, o.hi ?? 1.3), v = sp * rnd(0.5, 1.1); this.add(k, x + Math.cos(a) * (o.r || 0), y, z + Math.sin(a) * (o.r || 0), { vx: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v, vz: Math.sin(a) * Math.cos(e) * v, ...o, s: (o.s || 0.1) * rnd(0.65, 1.3), life: (o.life || 1) * rnd(0.75, 1.2), t: -(o.delay || 0) * rnd(), col: o.cols ? o.cols[i % o.cols.length] : o.col ?? 0xffffff }); } }
  ring(x, y, z, s, life, col = 0xffffff) { this.add('ring', x, y, z, { s: s * 0.15, grow: s, life, g: 0, spin: 0, col }); }
  rays(x, y, z, size, t, k = 0.9) { this.ray.position.set(x, y, z); this.ray.scale.setScalar(size); this.rt = t; this.rkk = k; }
  step(dt, cam) {
    this.rt -= dt; this.rk += ((this.rt > 0 ? this.rkk : 0) - this.rk) * (1 - Math.exp(-dt * (this.rt > 0 ? 9 : 3))); this.rayM.uniforms.k.value = this.rk; this.rayM.uniforms.t.value += dt; this.ray.visible = this.rk > 0.01; this.ray.quaternion.copy(cam.quaternion);
    for (const k in this.T) {
      const T = this.T[k], L = T.L; let n = 0;
      for (let i = L.length - 1; i >= 0; i--) if (L[i].t > L[i].life) L.splice(i, 1);
      for (const p of L) {
        p.t += dt; if (p.t < 0) continue; const u = clamp(p.t / p.life);
        p.vy -= p.g * dt; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; p.vz *= d; if (T.flut) { p.vx += Math.sin(p.t * 3 + p.ph) * dt * 1.4; p.vz += Math.cos(p.t * 2.3 + p.ph) * dt * 0.8; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.spin * dt; p.b += p.spin * 0.6 * dt;
        if (p.floor) { const y = ground(p.x, p.z) + 0.02; if (p.y < y) { p.y = y; if (p.floor === 2) p.t = Math.max(p.t, p.life); p.vy = Math.abs(p.vy) > 1 ? -p.vy * 0.35 : 0; p.vx *= 0.4; p.vz *= 0.4; p.spin *= 0.3; if (T.flut) p.g = 0; } }
        let s = p.s + p.grow * (1 - (1 - u) ** 2); if (k !== 'ring') s *= ss(0, 0.08, u + 0.02) * (k === 'puff' ? 1 - u * u : ss(1, 0.72, u));
        P.set(p.x, p.y, p.z);
        if (T.str) { D.set(p.vx, p.vy, p.vz); const v = D.length(); const q = 1 + Math.min(v * 0.12, 1.1); D.divideScalar(v || 1); Q.setFromUnitVectors(UP, D); S.set(s / Math.sqrt(q), s * q, s / Math.sqrt(q)); }
        else if (T.flat) { Q.identity(); S.set(s, 1, s); } else if (k === 'puff') { Q.identity(); S.setScalar(s); }
        else if (T.flut) { Q.setFromEuler(E.set(p.a, p.b, p.ph)); S.setScalar(s); } else { Q.copy(cam.quaternion); D.set(0, 0, 1); const q2 = new Quaternion().setFromAxisAngle(D, Math.sin(p.a) * 0.5); Q.multiply(q2); S.setScalar(s); }
        T.im.setMatrixAt(n, M.compose(P, Q, S)); C.setHex(p.col); if (T.flat) C.multiplyScalar(1); T.im.setColorAt(n, C); n++;
      }
      T.im.count = n; T.im.visible = n > 0; if (n) { T.im.instanceMatrix.needsUpdate = true; T.im.instanceColor.needsUpdate = true; }
      if (T.flat && n) T.im.material.opacity = 0.5;
    }
    for (const c of this.crowns) c.step(dt);
  }
  crown(x, z, y, pow, tilt, rs = 1) { const c = this.crowns.find((q) => !q.on) || this.crowns[0]; c.start(x, y, z, pow, tilt); c.rs = rs; c.flat = false; return c; }
}

// ── しろみの王冠：落ちた勢いで立ち上がって広がり、ぺたんと戻る
const CT = 72, CR = 20;
class Crown {
  constructor(scene, mat) {
    const g = new BufferGeometry(); this.p = new BufferAttribute(new Float32Array((CR + 1) * CT * 3), 3); this.nn = new BufferAttribute(new Float32Array((CR + 1) * CT * 3), 3); this.p.setUsage(DynamicDrawUsage); this.nn.setUsage(DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('normal', this.nn);
    const I = []; for (let j = 0; j < CR; j++) for (let i = 0; i < CT; i++) { const a = j * CT + i, b = j * CT + ((i + 1) % CT); I.push(a, b, a + CT, b, b + CT, a + CT); } g.setIndex(I); this.g = g;
    const m2 = mat.clone(); m2.onBeforeCompile = mat.onBeforeCompile; m2.customProgramCacheKey = () => 'alb2'; m2.side = DoubleSide; this.m = new Mesh(g, m2); this.m.frustumCulled = false; this.m.castShadow = true; this.m.visible = false; scene.add(this.m);
  }
  start(x, y, z, pow, tilt = [0, 0]) { this.on = true; this.t = 0; this.pw = pow; this.x = x; this.y = y; this.z = z; this.tl = tilt; this.ph = rnd(TAU); this.n = 9 + Math.floor(rnd(4)); this.m.visible = true; }
  step(dt) {
    if (!this.on) return; this.t += dt; const t = this.t, w = this.pw; const R = (0.35 + 0.95 * (1 - Math.exp(-t * 5.5))) * (0.75 + 0.4 * w) * this.rs, H = w * 1.35 * Math.sin(Math.PI * clamp(t / 0.72)) * Math.exp(-t * 0.8), fade = ss(1.15, 0.72, t); if (t > 1.2) { this.on = false; this.m.visible = false; return; }
    const a = this.p.array; for (let i = 0; i < CT; i++) { const th = (i / CT) * TAU, sp = 0.5 + 0.5 * Math.sin(th * this.n + this.ph), k = 0.55 + 0.75 * sp ** 1.5 + 0.12 * Math.sin(th * 3 + this.ph), c = Math.cos(th), s = Math.sin(th), lean = 1 + 0.35 * (c * this.tl[0] + s * this.tl[1]);
      for (let j = 0; j <= CR; j++) { const u = j / CR; let r, y; if (u < 0.55) { const q = u / 0.55; r = R * q * 0.92; y = 0.05 * (1 - q * q) + 0.02; } else { const q = (u - 0.55) / 0.45; const o = q < 0.86 ? 1 : Math.sqrt(Math.max(0, 1 - ((q - 0.86) / 0.14) ** 2)); r = R * (0.92 + 0.3 * Math.pow(q, 1.4)) + 0.05 * Math.sin(Math.PI * q); y = 0.02 + H * k * q * o * lean; r += (1 - o) * 0.03; }
        r *= (1 + 0.06 * Math.sin(th * 5 + this.ph)) * mix(0.6, 1, fade); const o = (j * CT + i) * 3; const X = c * r, Z = s * r; a[o] = this.x + X; a[o + 1] = this.y + y * fade + (this.flat ? 0 : ground(this.x + X, this.z + Z) - ground(this.x, this.z)); a[o + 2] = this.z + Z; } }
    this.p.needsUpdate = true; this.g.computeVertexNormals(); this.nn = this.g.attributes.normal; this.nn.needsUpdate = true;
  }
}
