// a02_flowers.js — idea 2: where she walks, flowers of ice with a little light inside come up out of the snow. They stay as the way she went, spread over the whole street at the festival, and drift away petal by petal when the lights go out
import * as THREE from 'three';
import { mat, U, consts } from './glsl.js';
import { inst } from './fx.js';
import { oklch } from './color.js';
const C = (l, c, h) => consts.v3(oklch(l, c, h));
export const FLOWERS = 700; const NX = 110, NZ = 525, X0 = -9.4, Z0 = -70, SX = 17.6, SZ = 84; // the chart of coloured light the flowers throw on the snow: 16 cm a cell
const dieU = { value: -1 }; const glowTex = new THREE.DataTexture(new Uint8Array(NX * NZ * 4), NX, NZ, THREE.RGBAFormat, THREE.UnsignedByteType); glowTex.minFilter = glowTex.magFilter = THREE.LinearFilter; glowTex.needsUpdate = true; U.tGlow.value = glowTex;
function geo() { // kind: 0 petal (x across, y along, z thick), 1 heart, 2 stem, 3 the little heap of snow it breaks through
  const P = [], K = [], tri = (a, b, c, k, q) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) K.push(k, q); };
  for (const [n, size, k0] of [[6, 1, 0], [5, .62, .5]]) for (let i = 0; i < n; i++) { const q = (i + k0) / n * Math.PI * 2 + (size < 1 ? 10 : 0), R = [[0, 0], [.42, .44], [.40, .80]].map(([w, y]) => [[-w * size * .72, y * size, .02], [0, y * size, .085 * size], [w * size * .72, y * size, .02], [0, y * size, -.05 * size]]); const tip = [0, 1.12 * size, .05]; for (let j = 0; j < 4; j++) { const l = (j + 1) % 4; tri([0, 0, 0], R[1][j], R[1][l], 0, q); tri(R[1][j], R[2][j], R[1][l], 0, q); tri(R[1][l], R[2][j], R[2][l], 0, q); tri(R[2][j], tip, R[2][l], 0, q); } }
  const add = (g, k) => { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); K.push(k, 0); } }; add(new THREE.IcosahedronGeometry(1, 0), 1); const st = new THREE.CylinderGeometry(.045, .07, 1, 5, 1, true); st.translate(0, .5, 0); add(st, 2); const dm = new THREE.SphereGeometry(1, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2); add(dm, 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.setAttribute('kind', new THREE.Float32BufferAttribute(K, 2)); return g;
}
const HUES = [[.80, .14, 355], [.82, .13, 25], [.87, .13, 78], [.86, .09, 195], [.80, .12, 240], [.78, .13, 300]].map(q => oklch(...q)); // rose, coral, gold, ice, blue, lilac: no green between them
const tint = u => { const k = ((u % 6) + 6) % 6, i = Math.floor(k); return HUES[i].clone().lerp(HUES[(i + 1) % 6], (k - i) ** 2 * (3 - 2 * (k - i))); };
export class Flowers {
  static idea = 2;
  constructor(x) {
    this.x = x; this.n = 0; this.i = 0; this.dist = 0; this.last = null; this.side = 1; this.cells = new Map(); this.soon = []; this.acc = 0; this.k = 0; this.note = 0; this.spread = false;
    const src = geo(), g = inst(src, FLOWERS, { a: 4, b: 4, s: 2 }); g.setAttribute('kind', src.attributes.kind); g.instanceCount = 0; this.g = g; this.F = new Float32Array(NX * NZ * 3);
    this.mesh = new THREE.Mesh(g, mat({ uniforms: { uDie: dieU }, vs: /* glsl */`in vec4 a,b;in vec2 s,kind;uniform float uDie;out vec3 vN,vW,vC;out vec4 vK;
vec3 rx(vec3 p,float t){float c=cos(t),q=sin(t);return vec3(p.x,p.y*c-p.z*q,p.y*q+p.z*c);} vec3 ry(vec3 p,float t){float c=cos(t),q=sin(t);return vec3(p.x*c+p.z*q,p.y,p.z*c-p.x*q);}
void main(){float t=uTime-a.w;vC=b.rgb;float e=uDie>0.?max(0.,uTime-uDie-s.x*3.2):0.;if(t<0.||e>4.5){gl_Position=vec4(0.,0.,-9.,1.);return;}
 float sz=b.w,o=max(0.,t-.30),grow=1.-exp(-o*7.)*cos(o*11.),open=1.-exp(-o*4.2)*cos(o*7.5);vec3 p,n=normal;float k=kind.x,h=(.95+.35*s.y)*sz*max(0.,grow);vec3 top=vec3(0.,h,0.);top.xz+=vec2(sin(uTime*1.3+a.x*3.),cos(uTime*1.1+a.z*3.))*.035*sz*grow;float gone=1.;
 if(k<.5){bool in_=kind.y>9.;float q=in_?kind.y-10.:kind.y,y=position.y;float up=mix(1.52,in_?.95:.40,clamp(open,0.,1.25))-.42*y*clamp(open,0.,1.)*(in_?.4:1.);/* petals curl outwards */p=position*sz*max(0.,grow);p=rx(p,PI*.5-up);n=rx(n,PI*.5-up);p=ry(p,q+s.x*6.);n=ry(n,q+s.x*6.);
  if(e>0.){float r=fract(s.x*7.+q*.37),w=e*(.6+.6*r);vec3 dr=vec3(cos(q+s.x*6.+w*1.6),0.,sin(q+s.x*6.+w*1.6))*w*.5;dr.y=w*w*.32+w*.25;dr.x+=.22*e*e*.3;p=rx(p,w*2.6*r)*(1.-.55*sat(e/4.5));gone=1.-smoothstep(2.2,4.4,e);p=p*gone*smoothstep(.5,2.2,distance(a.xyz+dr,cameraPosition))+dr;}p+=top;}
 else if(k<1.5){p=position*sz*.17*max(0.,grow)*(1.-smoothstep(.2,1.2,e))+top+vec3(0.,.05*sz,0.);}
 else if(k<2.5){p=vec3(position.x*sz,position.y*h,position.z*sz)*vec3(1.,1.-smoothstep(0.,1.,e),1.);p.xz+=top.xz*position.y;}
 else{float m=smoothstep(0.,.26,t)*(1.-.62*smoothstep(.30,.75,t))*(1.-smoothstep(.5,2.,e));p=position*vec3(.62,.50,.62)*sz*m;p.y-=.02*sz;}
 vK=vec4(k,k<.5?position.y:0.,open,gone);vN=n;vec3 w=a.xyz+p;if(rolling())w.y+=roll(a.xz).z;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fs: /* glsl */`in vec3 vN,vW,vC;in vec4 vK;void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);if(dot(n,V)<0.)n=-n;float f=pow(1.-sat(dot(n,V)),2.)*(1.-.55*uDay);vec3 L=ambient(n)*.9+uSunC*uSunK*sat(dot(n,uSun)*.6+.4)/PI,c;float br=.92+.08*sin(uTime*1.7+vW.x*5.+vW.z*3.);
 if(vK.x<.5){float in_=exp(-vK.y*2.1);vec3 K=pow(vC,vec3(1.+1.3*uDay));c=mix(K,${C(.95, .02, 230)},(.30+.30*vK.y)*(1.-.85*uDay))*L*.75+K*(.24+1.5*in_)*br*clamp(vK.z,0.,1.2)*(1.+.5*uHold)+${C(.93, .03, 220)}*f*(.22+L*.5);}
 else if(vK.x<1.5)c=mix(vC,${C(.95, .07, 90)},.75)*2.1*br;else if(vK.x<2.5)c=${C(.80, .07, 165)}*(L*.6+.10)+vC*.12;else c=${C(.945, .014, 248)}*L+vC*.10;
 if(waving())c+=wave(vW)*.55;oC=vec4(haze(c,vW),1.);}`, opts: { side: THREE.DoubleSide } })); this.mesh.frustumCulled = false; this.mesh.visible = false; this.group = this.mesh; this.v = new THREE.Vector3();
  }
  warm(on) { this.mesh.visible = on; }
  key(x, z) { return Math.floor(x / .3) + ',' + Math.floor(z / .3); }
  near(x, z, r) { const a = Math.floor(x / .3), b = Math.floor(z / .3), m = Math.ceil(r / .3); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const q = this.cells.get((a + i) + ',' + (b + j)); if (q) for (const p of q) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r) return true; } return false; }
  add(x, z, delay, hue, size, gap = .26) { // one more flower, if there is room for it and she could stand there
    const { space } = this.x; if (this.n >= FLOWERS || !space.free(x, z) || this.near(x, z, gap)) return false; const i = this.n++, y = space.ground(x, z), c = tint(hue), A = this.g.attributes, now = U.uTime.value; A.a.setXYZW(i, x, y - .01, z, now + delay); A.b.setXYZW(i, c.x, c.y, c.z, size); A.s.setXY(i, Math.random(), Math.random()); A.a.needsUpdate = A.b.needsUpdate = A.s.needsUpdate = true; this.g.instanceCount = this.n; this.mesh.visible = true; const k = this.key(x, z); (this.cells.get(k) || this.cells.set(k, []).get(k)).push([x, z]); this.soon.push({ x, z, c, t: now + delay + .34, r: size * 3.4, k: 0 }); return true;
  }
  hue() { return this.trail * .22; } // the way she goes turns slowly through rose, gold, mint, blue and lilac
  shine() { // the light on the snow follows the flowers that have just opened
    const now = U.uTime.value; let any = false; for (let q = this.soon.length - 1; q >= 0; q--) { const f = this.soon[q]; if (now < f.t) continue; const k = Math.min(1, (now - f.t) / .6), d = k - f.k; if (d < .15 && k < 1) continue; f.k = k; if (k >= 1) this.soon.splice(q, 1); any = true; const cx = (f.x - X0) / SX * NX - .5, cz = (f.z - Z0) / SZ * NZ - .5, R = f.r / .16, i0 = Math.max(0, Math.floor(cx - R)), i1 = Math.min(NX - 1, Math.ceil(cx + R)), j0 = Math.max(0, Math.floor(cz - R)), j1 = Math.min(NZ - 1, Math.ceil(cz + R)), D = glowTex.image.data; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const r2 = ((i - cx) ** 2 + (j - cz) ** 2) / (R * R); if (r2 > 1) continue; const w = d * (1 - r2) ** 2 * 165, o = j * NX + i; for (let m = 0; m < 3; m++) { const v = this.F[o * 3 + m] += w * [f.c.x, f.c.y, f.c.z][m]; D[o * 4 + m] = 255 * (1 - Math.exp(-v / 255)); } } }
    if (any) glowTex.needsUpdate = true;
  }
  clear() { this.n = this.i = 0; this.g.instanceCount = 0; this.mesh.visible = false; this.cells.clear(); this.soon.length = 0; this.F.fill(0); glowTex.image.data.fill(0); glowTex.needsUpdate = true; this.spread = false; dieU.value = -1; this.last = null; }
  carpet() { // the festival: from her feet outwards the whole street comes into flower
    const { space, hero } = this.x, c = []; for (let i = 0; i < space.ok.length; i++) if (space.ok[i]) { const [x, z] = space.xy(i); if (z > -62 && z < 6) c.push([x + (Math.random() - .5) * .2, z + (Math.random() - .5) * .2]); } for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[c[i], c[j]] = [c[j], c[i]]; } const room = FLOWERS - this.n; let got = 0; for (const [gap, far] of [[.52, 7.5], [1.0, 60], [.75, 24]]) for (const [x, z] of c) { if (got >= room) return; const d = Math.hypot(x - hero.p.x, z - hero.p.z); if (d > far) continue; if (this.add(x, z, .1 + d * .085 + Math.random() * .25, d * .34 + .5 * Math.random(), .13 + .07 * Math.random(), gap)) got++; }
  }
  step(dt) {
    const { hero, G, sound, sparks, look } = this.x, p = hero.p; this.acc -= dt;
    if (!this.last) { this.last = p.clone(); this.trail = 0; } const d = Math.hypot(p.x - this.last.x, p.z - this.last.z);
    if (d > 3) this.last.copy(p); /* she was put somewhere else */ else if (d > .40 && dieU.value < 0) { // one step
      const ux = (p.x - this.last.x) / d, uz = (p.z - this.last.z) / d; this.trail += d; this.dist += d; this.last.copy(p); this.side = -this.side; const q = .17 + Math.random() * .10; if (this.add(p.x - ux * .28 - uz * q * this.side, p.z - uz * .28 + ux * q * this.side, 0, this.hue(), .125 + .045 * Math.random())) { const S = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], n = S[this.note++ % 20 > 10 ? 20 - (this.note - 1) % 20 : (this.note - 1) % 20]; sound.tone(523.25 * 2 ** (n / 12), .9, .030, [[1, 1, 1], [3, .25, .4]], .3); look(p, 9, 2.2); }
      this.walked = true;
    }
    if (this.walked && !hero.path.length && dieU.value < 0) { // she has arrived: a garden opens around her feet
      this.walked = false; if (this.dist > 1.2) { const n0 = this.n; for (const [r, m] of [[.62, 7], [1.02, 11], [1.46, 15]]) for (let i = 0; i < m; i++) { const a = i / m * 6.283 + r * 3; this.add(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, r * .42 + Math.random() * .06, this.hue() + (r - .6) * 2.4, .165 - .025 * r + .03 * Math.random()); } if (this.n > n0) { for (let i = 0; i < 6; i++) sound.tone(523.25 * 2 ** ([0, 4, 7, 12, 16, 19][i] / 12), 1.4, .032, [[1, 1, 1], [2, .3, .5]], .3 + i * .07); look(p, 14, 3); } this.dist = 0; } }
    if (G.phase === 'bells' && G.pt > 7.7 && !this.spread) { this.spread = true; this.carpet(); }
    if ((G.phase === 'fade' || G.phase === 'fest' && G.pt > 7.4) && dieU.value < 0 && this.n) /* all in the air before the festival ends: the first lantern (idea 14) wants a quiet picture */ dieU.value = U.uTime.value + .4; if (dieU.value > 0 && U.uTime.value > dieU.value + 8.2) this.clear(); if (G.phase === 'play' && this.spread && dieU.value < 0) this.clear();
    if (this.acc < 0) { this.acc = .08; this.shine(); } U.uGlow.value = dieU.value > 0 ? Math.max(0, 1 - Math.max(0, U.uTime.value - dieU.value - .5) / 4.5) : this.n ? 1 : 0;
  }
}
