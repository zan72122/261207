import * as THREE from 'three';
import { hill, POND, STAGES, VASE, PLAT, STEP } from '../core/layout.js';
import { smooth, rng, clamp } from '../core/m.js';
import { tint, U, PALE } from './tint.js';
import { attr, xf, inst, col, Kit } from './kit.js';
const C = h => new THREE.Color(h);
export const pondD = (x, z) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
export function nearPath(st, x, z) { let m = 99; for (let i = 0; i < st.path.p.length; i += 3) { const p = st.path.p[i]; m = Math.min(m, Math.hypot(p[0] - x, p[2] - z)); } return m; }
const noise = (x, z) => .5 + .25 * Math.sin(x * .42 + Math.sin(z * .37) * 1.7) + .25 * Math.sin(z * .51 + x * .23 + 1.3);
export function terrain(scene, trees) {
  // 中心ほど細かい同心の格子
  const R = 78, S = 128, pos = [], cl = [], idx = [], a1 = C('#86cc70'), a2 = C('#aedd84'), a3 = C('#69b46a'), dirt = C('#d9c08e'), sand = C('#efdcae'), far = C('#8fcf86'), c = new THREE.Color(), N = 88;
  for (let j = 0; j <= N; j++) { const r = Math.pow(j / N, 1.75) * R; for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, y = hill(x, z), n = noise(x, z), pd = pondD(x, z); pos.push(x, y, z); c.copy(a1).lerp(a2, smooth(.35, .85, n)).lerp(a3, smooth(.42, .05, n) * .7); c.lerp(sand, smooth(1.2, 1.0, pd)); c.lerp(far, smooth(26, 60, r) * .6); for (const t of trees) { const d = Math.hypot(t[0] - x, t[1] - z); if (d < 3.2) c.multiplyScalar(1 - .3 * (1 - smooth(.3, 3.2, d))); } const pw = STAGES[2].path; if (z > -2.4 && z < 8 && Math.abs(x) < 20) { const m = nearPath(STAGES[2], x, z); c.lerp(dirt, .45 * (1 - smooth(.7, 1.25, m))); } cl.push(c.r, c.g, c.b); } }
  for (let j = 0; j < N; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + 1, d = a + S + 1, e = d + 1; idx.push(a, b, e, a, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals(); attr(g, null, 3);
  const m = tint({ roughness: .95, envMapIntensity: .55 }, { nopop: 1, rim: .05, color: 'float qm = sin(vWp.x*9.+sin(vWp.z*7.)*2.)*sin(vWp.z*8.3+sin(vWp.x*5.)); diffuseColor.rgb *= 1. + qm*.035;' }); const me = new THREE.Mesh(g, m); me.receiveShadow = true; scene.add(me); return me;
}
// 敷石の小道
export function pathway(st) {
  const k = new THREE.Shape(), g = new THREE.BufferGeometry(), P = [], I = [], seg = 14; // 角の取れた石：上面・面取り・側面
  const ring = (s, y) => { for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, q = Math.pow(Math.abs(Math.cos(a)), .55) * Math.sign(Math.cos(a)), w = Math.pow(Math.abs(Math.sin(a)), .55) * Math.sign(Math.sin(a)); P.push(q * .5 * s, y, w * .5 * s); } }; ring(1, -.08); ring(1, .03); ring(.9, .062); P.push(0, .068, 0);
  for (let r = 0; r < 2; r++) for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg, c = a + seg, d = b + seg; I.push(a, c, d, a, d, b); } for (let i = 0; i < seg; i++) I.push(2 * seg + i, 3 * seg, 2 * seg + (i + 1) % seg);
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); attr(g, '#ffffff', 1);
  const list = [], R = rng(5 + st.i), pal = ['#ffb27a', '#ffc79a', '#f79a62', '#ffd9b0', '#ffbb94'].map(C); for (let s = .35, row = 0; s < st.path.length - .15; s += .47, row++) { const f = st.path.at(s), yaw = Math.atan2(f.t[0], f.t[2]), n = row % 2 ? 3 : 2, W = 1.42; let x = -W / 2; const ws = [...Array(n)].map(() => .8 + R() * .5), T = ws.reduce((a, b) => a + b); for (const w of ws) { const ww = w / T * W, o = x + ww / 2; x += ww; const px = f.p[0] + Math.cos(yaw) * o, pz = f.p[2] - Math.sin(yaw) * o, y = hill(px, pz); list.push({ m: xf([px, y - .012 + R() * .012, pz], [(R() - .5) * .05, yaw + (R() - .5) * .12, (R() - .5) * .05], [ww - .055, .8, .415]), c: pal[Math.floor(R() * 5)].clone().multiplyScalar(.92 + R() * .14) }); } }
  return inst(g, tint({ roughness: .8 }, { nopop: 1, rim: .1 }), list, { shadow: false });
}
// 池
export function pond(scene) {
  const g = new THREE.CircleGeometry(1, 72); g.rotateX(-Math.PI / 2); g.scale(POND.rx * 1.02, 1, POND.rz * 1.02); const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { ...U, uSkyT: { value: C('#8fd0fb') }, uSkyH: { value: C('#fff') }, uSunC: { value: C('#fff') }, uDrop: { value: new THREE.Vector4(0, 0, -9, 0) } },
    vertexShader: 'varying vec3 vWp; varying vec2 vP; void main(){ vP = position.xz; vec4 w = modelMatrix*vec4(position,1.); vWp = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `\n#ifndef sq2\n#define sq2(x) ((x)*(x))\n#endif\nvarying vec3 vWp; varying vec2 vP; uniform float uTime,uWave[8],uNight; uniform vec2 uSrc; uniform vec3 uSkyT,uSkyH,uSunC,uHue[8]; uniform vec4 uDrop;` + PALE + `
    float hgt(vec2 p){ float t=uTime; float h = sin(p.x*1.6+t*.9+sin(p.y*1.1+t*.5))*.5 + sin(p.y*2.6-t*1.2+p.x*.8)*.35 + sin(p.x*5.2+p.y*3.4+t*2.1)*.14 + sin(p.y*7.1-p.x*4.3-t*2.6)*.09; float d = distance(p,uDrop.xy), a = t-uDrop.z; h += a<0.?0.: sin(d*9.-a*9.)*exp(-d*.6-a*1.1)*step(d,a*1.6+.2)*2.4*uDrop.w; return h; }
    void main(){ vec2 e = vec2(.05,0.); float h = hgt(vWp.xz); vec3 n = normalize(vec3((h-hgt(vWp.xz+e.xy))*.8, 1., (h-hgt(vWp.xz+e.yx))*.8)); vec3 V = normalize(cameraPosition - vWp); float f = .06+.94*pow(1.-max(0.,dot(n,V)),4.); float r = length(vP/vec2(${(POND.rx * 1.02).toFixed(2)},${(POND.rz * 1.02).toFixed(2)})); float k = revealAt(vWp, uWave[4]);
    vec3 deep = mix(vec3(.10,.42,.80), vec3(.36,.80,.95), smoothstep(.35,.98,r)); vec3 R = reflect(-V,n); vec3 sk = mix(uSkyH, uSkyT, smoothstep(0.,.6,R.y)); vec3 c = mix(deep, sk, clamp(f*1.1,0.,.8)); c = mix(c, c*vec3(.55,.5,.85), uNight*.6);
    float ca = pow(max(0., sin(vWp.x*3.+h*2.4+uTime*.6)*sin(vWp.z*3.6-h*2.+uTime*.4)), 3.); c += vec3(.25,.33,.3)*ca*(1.-f); float sp = pow(max(0.,dot(R,normalize(vec3(-.35,.34,-.86)))),420.); c += uSunC*sp*1.1; float foam = smoothstep(.93+.015*sin(atan(vP.y,vP.x)*22.+uTime),.985,r); c = mix(c, vec3(1.), foam*.75);
    vec3 p = mix(vec3(.80,.77,.84), vec3(.93,.90,.93), .5+.5*h*.6+f*.4); p = mix(p, vec3(.96,.94,.95), foam); c = mix(p, c, k); float d = distance(vWp.xz,uSrc)+qn(vWp.xz)*.75; c += uHue[4]*exp(-sq2((uWave[4]-d-.3)/.75))*.9;
    gl_FragColor = vec4(c, smoothstep(1.,.985,r)); 
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const me = new THREE.Mesh(g, m); me.position.set(POND.x, -.13, POND.z); scene.add(me);
  // 睡蓮の葉と花
  const k = new Kit(), R = rng(31); for (let i = 0; i < 13; i++) { const a = R() * 6.28, r = .45 + R() * .42, x = POND.x + Math.cos(a) * r * POND.rx, z = POND.z + Math.sin(a) * r * POND.rz, s = .3 + R() * .26, lg = new THREE.CircleGeometry(s, 22, .25, 5.8); lg.rotateX(-Math.PI / 2); k.add(lg, (X, Y, Z) => col('#4fae62', '#8bd67c', Math.hypot(X, Z) / s), 3, xf([x, -.105 + i * .0012, z], [0, R() * 6, 0])); if (i % 3 === 0) for (let j = 0; j < 13; j++) { const q = j % 2 ? .75 : 1, pg = new THREE.SphereGeometry(.075, 8, 6); pg.scale(.5, .28, 1.25); pg.translate(0, 0, .085); k.add(pg, '#ffb5d6', 0, xf([x, -.05 + (j % 2) * .03, z], [-.35 - (j % 2) * .5, j * .966, 0], q * 1.15)); } }
  const lm = new THREE.Mesh(k.geo(), tint({ side: 2, roughness: .6 }, {})); lm.receiveShadow = true; scene.add(lm); return { mesh: me, u: m.uniforms };
}
export function blade() { // 1株＝細い葉6枚。先ほど明るく、よく揺れる
  const P = [], N = [], K = [], Sw = [], I = [], a = C('#5aa556'), b = C('#bfe592'), R = rng(3); for (let i = 0; i < 5; i++) { const t = i / 5 * 6.28 + R(), h = .2 + R() * .17, l = .05 + R() * .1, w = .016, o = .05 * R(), dx = Math.cos(t), dz = Math.sin(t), v = P.length / 3; for (const [y, s, q] of [[0, 1, 0], [.55, .8, .35], [1, 0, 1]]) { for (const e of s ? [-1, 1] : [0]) { P.push(dx * (o + l * q) - dz * w * s * e, h * y, dz * (o + l * q) + dx * w * s * e); N.push(dx * .25, 1, dz * .25); const c = a.clone().lerp(b, y); K.push(c.r, c.g, c.b); Sw.push(y * y); } } I.push(v, v + 1, v + 3, v, v + 3, v + 2, v + 2, v + 3, v + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(Sw, 1)); g.setAttribute('aBand', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3).fill(3), 1)); g.setIndex(I); return g;
}
// 物を置いてよい場所か
export function free(x, z, pad = 0) {
  if (pondD(x, z) < 1.12 + pad * .1) return false; if (Math.hypot(x - VASE[0], z - VASE[2]) < 1.5 + pad) return false; for (const s of STAGES) if (nearPath(s, x, z) < .98 + pad) return false;
  if (Math.abs(z - PLAT.z) < 1.15 + pad && x > STAGES[2].bx - .5 && x < PLAT.x + 1.3) return false; return Math.hypot(x - PLAT.x, z - PLAT.z) > 1.7 + pad;
}
export function grass(scene) {
  const R = rng(11), list = []; let tries = 0; while (list.length < 4600 && tries++ < 40000) { const a = R() * 6.28, r = Math.sqrt(R()) * 23, x = Math.cos(a) * r * 1.12, z = Math.sin(a) * r * .82 + 1; if (!free(x, z)) continue; const n = noise(x, z); if (R() > .35 + n * .7) continue; const s = .75 + R() * .75; list.push({ m: xf([x, hill(x, z) - .015, z], [0, R() * 6.28, 0], [s, s * (.8 + n * .5), s]), c: new THREE.Color(1, 1, 1).lerp(C(R() < .5 ? '#d8ffb8' : '#b8e8a0'), R() * .8) }); }
  const m = inst(blade(), tint({ side: 2, roughness: .9, envMapIntensity: .5 }, { sway: 1, rim: 0, noflip: 1 }), list, { shadow: false }); scene.add(m); return m;
}
