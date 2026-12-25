// a02_snowdrops.js — idea 2, brought back into the world of the harbour: where the snow is touched, two or three snowdrops push up through it, nod for a while and go back to sleep. Real small flowers in the light of the street; they do not shine
import * as THREE from 'three';
import { mat, U } from './glsl.js';
import { inst } from './fx.js';
import { C, Build, TAU } from './kit.js';
export const SNOWDROPS = 48; const LIFE = 22;
function geo() { // a bent stem, two narrow leaves, a hanging bell of three petals round three short green-tipped ones; kind: 0 petal, 1 green, 2 crumbled snow; second number: how high up
  const b = new Build(2), stem = t => [.30 * Math.max(0, t - .55) ** 1.6 * 2.2, t < .82 ? t : .82 + .16 * Math.sin((t - .82) / .18 * Math.PI) * .6, 0];
  for (let i = 0; i < 12; i++) for (let k = 0; k < 5; k++) { const P = (j, q) => { const c = stem(j / 12), a = q / 5 * TAU, r = .020 * (1 - .45 * j / 12); return [c[0] + Math.cos(a) * r, c[1], Math.sin(a) * r]; }; b.tri(P(i, k), P(i + 1, k), P(i, k + 1), [1, i / 12]); b.tri(P(i, k + 1), P(i + 1, k), P(i + 1, k + 1), [1, i / 12]); }
  for (const [a, h, l] of [[2.4, .62, .30], [5.0, .50, .34]]) for (let i = 0; i < 6; i++) { const P = (j, s) => { const t = j / 6, w = .036 * Math.sin(Math.PI * (.12 + .88 * t)) ** .7 * (t < 1 ? 1 : 0), r = l * t * t, c = Math.cos(a), d = Math.sin(a); return [c * r - d * w * s, h * t, d * r + c * w * s]; }; b.tri(P(i, -1), P(i + 1, -1), P(i, 1), [1, .2]); b.tri(P(i, 1), P(i + 1, -1), P(i + 1, 1), [1, .2]); }
  const top = stem(1), petal = (a, L, W, open, k) => { const n = 7, m = 4, P = (i, j) => { const t = i / n, s = j / m * 2 - 1, w = W * Math.sin(Math.PI * Math.min(1, .10 + .92 * t)) ** .75, r = .018 + open * Math.sin(t * 2.2) + .030 * (1 - s * s) * Math.sin(Math.PI * t), y = -L * t, c = Math.cos(a), d = Math.sin(a); return [top[0] + c * r - d * w * s, top[1] + y, d * r + c * w * s]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { b.tri(P(i, j), P(i + 1, j), P(i, j + 1), [k, i / n]); b.tri(P(i, j + 1), P(i + 1, j), P(i + 1, j + 1), [k, i / n]); } };
  for (let i = 0; i < 3; i++) petal(i / 3 * TAU + .4, .27, .070, .085, 0); for (let i = 0; i < 3; i++) petal(i / 3 * TAU + 1.45, .15, .050, .040, 0);
  b.geo(new THREE.IcosahedronGeometry(.036, 1), [1, .9], p => [p[0] + top[0], p[1] + top[1] + .012, p[2]]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = .085 + .03 * (i % 3); b.geo(new THREE.IcosahedronGeometry(.040 + .014 * (i % 2), 1), [2, 0], p => [p[0] + Math.cos(a) * r, p[1] * .6 - .008, p[2] + Math.sin(a) * r]); }
  return b.done();
}
export class Snowdrops {
  static idea = 2;
  constructor(x) {
    this.x = x; this.i = 0; this.P = []; const src = geo(), g = inst(src, SNOWDROPS, { a: 4, s: 4 }); g.setAttribute('kind', src.attributes.kind); g.attributes.a.array.fill(-1e4); this.g = g; this.tris = src.attributes.position.count / 3;
    this.mesh = new THREE.Mesh(g, mat({ vs: /* glsl */`in vec4 a,s;in vec2 kind;out vec3 vN,vW;out vec2 vK;void main(){float t=uTime-a.w,up=smoothstep(0.,1.,sat((t-.25)/2.2)),dn=smoothstep(${(LIFE - 3).toFixed(1)},${LIFE.toFixed(1)},t),g=up*(1.-dn);if(t<0.||t>${LIFE.toFixed(1)}){gl_Position=vec4(0.,0.,-9.,1.);return;}
 float c=cos(s.x),q=sin(s.x),sw=(.030*sin(uTime*1.1+a.x*3.)+.018*sin(uTime*1.9+a.z*5.))*position.y*position.y;vec3 p=position,n=normal;if(kind.x<1.5){p.y-=1.06*(1.-g);p.x+=sw;}else p*=smoothstep(0.,.5,t)*(1.-dn);p.xz=vec2(p.x*c+p.z*q,p.z*c-p.x*q);n.xz=vec2(n.x*c+n.z*q,n.z*c-n.x*q);vec3 w=a.xyz+p*s.y;vN=n;vW=w;vK=kind;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fs: /* glsl */`in vec3 vN,vW;in vec2 vK;void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);if(dot(n,V)<0.)n=-n;vec3 a=vK.x<.5?mix(${C(.955, .012, 100)},${C(.90, .05, 130)},smoothstep(.45,0.,vK.y)*.5):vK.x<1.5?${C(.50, .075, 142)}:${C(.945, .014, 248)};float wr=vK.x<.5?.45:.15;
 vec3 L=ambient(normalize(n+vec3(0.,.5,0.)))*1.02+uSunC*uSunK*max(0.,(dot(n,uSun)+wr)/(1.+wr))/PI*.8+uLampC*uP*(.10+.06*n.y);if(uMg.w>.001)L+=muffL(vW,n,.4);if(shafts())L+=shaftL(vW,n);vec3 c=a*L;if(waving())c+=wave(vW)*a*.5;oC=vec4(haze(c,vW),1.);}`, opts: { side: THREE.DoubleSide } })); this.mesh.frustumCulled = false; this.mesh.visible = false; this.group = this.mesh; this.till = -1;
  }
  warm(on) { this.mesh.visible = on; }
  add(x, z, delay) { const { space } = this.x, now = U.uTime.value; if (this.P.some(p => now - p[2] < LIFE && Math.hypot(p[0] - x, p[1] - z) < .11)) return false; const i = this.i++ % SNOWDROPS, A = this.g.attributes; this.P[i] = [x, z, now + delay]; A.a.setXYZW(i, x, space.ground(x, z) - .012, z, now + delay); A.s.setXYZW(i, Math.random() * TAU, .20 + .07 * Math.random(), 0, 0); A.a.needsUpdate = A.s.needsUpdate = true; this.till = now + delay + LIFE; return true; }
  grow(x, z) { // beside the spot she was sent to, so that she does not stand on them
    const { space, sound, hero } = this.x, a0 = Math.atan2(x - hero.p.x, z - hero.p.z) + (Math.random() < .5 ? 1 : -1) * 1.5; let n = 0; for (let i = 0; i < 9 && n < 3; i++) { const a = a0 + (Math.random() - .5) * 1.1, r = .55 + .34 * Math.random(), X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (space.free(X, Z) && this.add(X, Z, .25 + n * .4)) n++; } if (n) { sound.tone(1046.5, 1.3, .016, [[1, 1, 1], [2, .25, .5]], .9); sound.tone(1318.5, 1.3, .013, [[1, 1, 1], [2, .25, .5]], 1.25); } this.grown = (this.grown || 0) + n; return n; }
  step() { this.mesh.visible = U.uTime.value < this.till; }
}
