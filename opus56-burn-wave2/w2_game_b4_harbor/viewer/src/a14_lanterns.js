// a14_lanterns.js — idea 14, brought back into the world of the harbour: when the festival is over and the lamps go out one by one, some of the windows let a paper lantern go. They rise slowly over the roofs and the hill, the wind carries them inland, they grow small and are lost among the stars. One colour, the colour of the lamps; no figures in the sky
import * as THREE from 'three';
import { mat, U } from './glsl.js';
import { inst } from './fx.js';
import { V3, C, ADD, Build, clamp, smooth, note } from './kit.js';
export const LANTERNS = 110, FADE = 14; const LAST = 5.2, LIFE = 9; // the last one leaves then; how long one is seen
const P = new V3();
function lantern() { // eight panes of paper on a wide foot, open below
  const b = new Build(2), R = [[.28, -.52], [.40, -.14], [.39, .26], [.24, .48], [.02, .55]], n = 8; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const p = (k, q) => { const a = q / n * Math.PI * 2; return [Math.cos(a) * R[k][0], R[k][1], Math.sin(a) * R[k][0]]; }; const K = v => [v[1] + .5, 0]; b.tri(p(j, i), p(j + 1, i), p(j, i + 1), K); b.tri(p(j, i + 1), p(j + 1, i), p(j + 1, i + 1), K); } return b.done(); }
export class Lanterns {
  static idea = 14;
  constructor(x) {
    this.x = x; this.group = new THREE.Group(); this.T = -1; this.rounds = 0; const u = this.u = { uT: { value: -1 } };
    const way = /* glsl */`uniform float uT;in vec4 a,b;out float vG;
      // a: where from, when. b: a number, how fast it climbs, how far the wind takes it, how big it is
      vec3 place(out float s){float t=uT-a.w,h=b.x,k=t/${LIFE.toFixed(1)};vec3 p=a.xyz+vec3(.35*sin(t*.55+h*40.)*min(1.,t*.4),b.y*(t*.55+.075*t*t),.35*cos(t*.45+h*23.)*min(1.,t*.4))+vec3(b.z*.30,0.,-b.z)*t*t*.045;s=b.w*(.34+min(distance(p,cameraPosition),320.)*.0038)*smoothstep(0.,1.1,t)*mix(1.,.30,smoothstep(.45,1.,k));vG=1.-smoothstep(.82,1.,k);if(t<0.||k>=1.)s=0.;return p;}`;
    const lg = inst(lantern(), LANTERNS, { a: 4, b: 4 }); lg.setAttribute('kind', lantern().attributes.kind); lg.attributes.a.array.fill(1e6); this.g = lg; const mk = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; this.group.add(o); return o; };
    this.m = mk(lg, mat({ uniforms: u, vs: /* glsl */`${way}in vec2 kind;out vec3 vN,vW;out float vY,vH;void main(){float s;vec3 p=place(s);float t=uT-a.w,h=b.x,r=.10*sin(t*1.1+h*30.),y=t*.2+h*6.;vec3 q=position,n=normal;q.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*q.xz;n.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*n.xz;q.xy=mat2(cos(r),-sin(r),sin(r),cos(r))*q.xy;vec3 w=p+q*s;vW=w;vN=n;vY=kind.x;vH=h;gl_Position=s<1e-4?vec4(0.,0.,-9.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fs: /* glsl */`in vec3 vN,vW;in float vY,vH,vG;void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW);float f=sat(dot(n,V)),fk=.94+.06*sin(uTime*(3.+2.*vH)+vH*50.);vec3 c=mix(${C(.84, .125, 74)}*1.15,${C(.62, .135, 56)}*.62,smoothstep(.02,.95,vY));oC=vec4(haze(c*(.55+.50*f)*fk*(.35+.65*vG),vW),1.);}` }));
    const g2 = inst(new THREE.OctahedronGeometry(1, 0), LANTERNS, {}); for (const k of ['a', 'b']) g2.setAttribute(k, lg.attributes[k]); // what the sea shows of it: a small trembling light, exactly where the mirror would have it
    this.m.name = 'lanterns'; this.sea = mk(g2, mat({ uniforms: u, vs: /* glsl */`${way}out vec3 vP;out float vH;void main(){float s;vec3 p=place(s),E=cameraPosition;const float Y=-1.8;float f=(E.y-Y)/max(.01,(E.y-Y)+(p.y-Y));vec3 S=vec3(mix(E.x,p.x,f),Y+.07,mix(E.z,p.z,f));vec2 D=normalize(S.xz-E.xz+1e-4);float d=length(S-E),h=b.x,w=max(s*f,d*.0028),l=w*2.5+d*.035*(.6+.8*h);float wob=sin(uTime*2.3+h*60.+position.x*2.)*w*.9;vec2 q=S.xz+D*position.x*l+vec2(-D.y,D.x)*(position.z*w+wob*(1.-abs(position.x)));vP=position;vH=h;vG*=.55;gl_Position=s<1e-4||p.y<Y?vec4(0.,0.,-9.,1.):projectionMatrix*viewMatrix*vec4(q.x,S.y+position.y*.02,q.y,1.);}`, fs: `in vec3 vP;in float vG,vH;void main(){float e=(1.-abs(vP.x));oC=vec4(${C(.74, .125, 68)}*e*e*vG*(.75+.25*sin(vP.x*14.+uTime*3.+vH*40.)),1.);}`, opts: ADD })); this.sea.renderOrder = 6;
  }
  warm(on) { this.m.visible = this.sea.visible = on; }
  // ---- the festival is over. Gives back when each light goes out: the far ones first, as they always did
  begin() {
    const { units, hero, magic, targets, sound } = this.x, A = this.g.attributes; this.T = 0; this.n = 0; this.rounds++; const d = u => Math.hypot(u.c.x - hero.p.x, u.c.z - hero.p.z), O = [...units].sort((a, b) => d(b) - d(a)), when = new Map(O.map((u, i) => [u, .3 + 8.5 * i / O.length]));
    const pool = O.filter(u => targets[u.id] > .5 && /house|building|stall|cottage|church|castle|ship|tree|hall|boathouse/.test(u.e.kind + u.e.type) && u.lamp.y > .3), N = pool.filter(u => d(u) < 75), F = pool.filter(u => d(u) >= 75), take = (L, n) => L.length <= n ? L : Array.from({ length: n }, (_, i) => L[Math.floor((i + Math.random()) * L.length / n)]); const S = [...take(N, 44), ...take(F, LANTERNS - 1 - Math.min(44, N.length))]; magic.muff(P); const L = [{ x: P.x, y: P.y + .12, z: P.z, t: .5, v: .62, w: .5, s: .62 }]; // the first one she lets go herself
    for (const u of S) L.push({ x: u.c.x, y: Math.max(u.max.y, u.lamp.y) + .3, z: u.c.z, t: 1.3 + (LAST - 1.3) * Math.random(), v: (1.1 + .9 * Math.random()) * (1 + Math.min(1.6, d(u) / 220)), w: 1 + 2 * Math.random(), s: .85 + .4 * Math.random() }); this.count = Math.min(LANTERNS, L.length); L.length = this.count; L.forEach((l, i) => { A.a.setXYZW(i, l.x, l.y, l.z, l.t); A.b.setXYZW(i, i ? Math.random() : .3, l.v, l.w, l.s); }); A.a.needsUpdate = A.b.needsUpdate = true; this.g.instanceCount = this.sea.geometry.instanceCount = this.count; this.times = L.map(l => l.t).sort((a, b) => a - b); sound.tone(note(-3), 3, .035, [[1, 1, 1], [2, .35, .6]]); return u => when.get(u) ?? 3;
  }
  step(dt0) {
    const { G, view, sound } = this.x; if (this.T < 0) return; const t = (this.T += dt0 * Math.min(1, G.ts)); this.u.uT.value = t; this.m.visible = this.sea.visible = t < LAST + LIFE;
    let n = 0; while (this.n < this.count && this.times[this.n] <= t) { this.n++; n++; } if (n && t - (this.st ?? -9) > .55) { this.st = t; this.q = (this.q || 0) + 1; sound.tone(note([0, 2, 4, 3, 5, 4, 7, 5, 9][this.q % 9] - 2), 2.6, .018, [[1, 1, 1], [2, .35, .6], [3, .10, .4]]); } if (t < .1) this.st = -9;
    if (view.idle > 1.2 && t > 1 && t < 11.5) view.tlift = Math.max(view.tlift || 0, .55); if (t > LAST + LIFE) this.T = -1;
  }
}
