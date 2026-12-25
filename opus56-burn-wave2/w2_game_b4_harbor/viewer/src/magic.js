// magic.js — the two quiet moments of the round: the muff that draws in the falling snow and breathes it out again, warm as a lantern (idea 1), and the stillness before the bells, in which one can see that snow is made of crystals (idea 13). All light here has the colour of the street lamps; nothing is drawn (or costs anything) while no magic is under way
import * as THREE from 'three';
import { mat, U, consts } from './glsl.js';
import { inst, S, SPIRAL } from './fx.js';
import { oklch } from './color.js';
const C = (l, c, h) => consts.v3(oklch(l, c, h)), V3 = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const MOTES = 260, CRYSTALS = 150, SUCK = 2.3, BEAT = .28, REL = SUCK + BEAT, BUSY = REL + 3.0, SNOW0 = REL + .7, SNOW1 = REL + 4.0; // seconds after the touch; MOTES and CRYSTALS are the upper limits of what is ever drawn
const M = { uM: { value: new V3() }, uIn: { value: 0 }, uOut: { value: -1 } };
const K = { uC: { value: new V3() }, uF: { value: new THREE.Vector2(0, -1) }, uG: { value: 0 }, uAway: { value: new V3() }, uT0: { value: 0 }, uGone: { value: 0 } };
function motes() { // a little gold dust in the whirl; let go, it drifts out over the snow and sinks
  const g = inst(new THREE.OctahedronGeometry(1, 0), MOTES, { seed: 4 }), a = g.attributes.seed.array; for (let i = 0; i < a.length; i++) a[i] = Math.random();
  return new THREE.Mesh(g, mat({ vs: /* glsl */`in vec4 seed;uniform vec3 uM;uniform float uIn,uOut;out vec3 vC;` + SPIRAL + /* glsl */`
void main(){vec3 p;float s=0.;vC=vec3(0.);float an=seed.z*6.2832;
 if(uOut<0.){float t=(uIn-seed.x*.56)/.42;if(t>0.&&t<1.){float r=1.2+6.*seed.y*seed.y;vec3 q=vec3(cos(an)*r,(seed.w<.6?.04:seed.w*2.6)-uM.y,sin(an)*r);p=uM+spiral(q,t,.1+1.1*fract(seed.z*7.),normalize(uM.xz-cameraPosition.xz));s=(.0065+.006*seed.w)*smoothstep(0.,.12,t)*(1.-smoothstep(.93,1.,t));vC=${C(.86, .09, 78)}*(.7+.6*t);}}
 else{float L=1.6+1.4*seed.x,k=uOut/L;if(k<1.){float r=(.7+4.6*seed.y)*(1.-exp(-uOut*1.3)),a=an+.4*(1.-exp(-uOut*1.2));p=uM+vec3(cos(a)*r,(.15+.7*seed.w)*(1.-exp(-uOut*2.))-.11*uOut*uOut+.04*sin(uOut*3.+an*9.),sin(a)*r);p.y=max(p.y,uM.y-.66);s=(.0075+.007*seed.z)*smoothstep(0.,.10,uOut)*(1.-smoothstep(.45,1.,k));float tw=.5+.5*sin(uOut*(5.+4.*seed.x)+an*7.);vC=${C(.87, .10, 78)}*(.7+.9*tw*tw);}}
 if(s<=0.){gl_Position=vec4(0.,0.,-9.,1.);return;}s*=min(1.,distance(p,cameraPosition)*.22)*smoothstep(.35,1.2,distance(p,cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(p+position*s,1.);}`, fs: `in vec3 vC;void main(){oC=vec4(vC,1.);}`, uniforms: M }));
}
function crystalGeo() { // one snow crystal: six arms with two twigs each, 120 triangles
  const pos = [], idx = []; const bar = (cx, cy, dx, dy, l, w, t) => { const n = pos.length / 3, L = Math.hypot(dx, dy); dx /= L; dy /= L; for (const [a, b, c] of [[l, 0, 0], [-l, 0, 0], [0, w, 0], [0, -w, 0], [0, 0, t], [0, 0, -t]]) pos.push(cx + dx * a - dy * b, cy + dy * a + dx * b, c); for (const [a, b, c] of [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]) idx.push(n + a, n + b, n + c); };
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; bar(0, 0, Math.cos(a), Math.sin(a), 1, .07, .05); } for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; for (const sg of [1, -1]) { const b = a + sg * Math.PI / 3; bar(Math.cos(a) * .56 + Math.cos(b) * .17, Math.sin(a) * .56 + Math.sin(b) * .17, Math.cos(b), Math.sin(b), .20, .05, .04); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
function crystals() { // the flakes that hang nearest to the eye while time stands still: as small as big flakes are, lit by the sky and the lamps, no light of their own
  const g = inst(crystalGeo(), CRYSTALS, { seed: 4 }), a = g.attributes.seed.array; for (let i = 0; i < a.length; i++) a[i] = Math.random();
  return new THREE.Mesh(g, mat({ vs: /* glsl */`in vec4 seed;uniform vec3 uC,uAway;uniform vec2 uF;uniform float uG,uT0,uGone;out vec3 vN,vW;void main(){float z=1.5+5.5*pow(seed.x,1.2),t=uTime-uT0;vec2 sd=vec2(-uF.y,uF.x);vec3 p=vec3(uC.x+uF.x*z+sd.x*(seed.y-.5)*(1.+z*1.25),max(.05,uC.y+(seed.z-.40)*(.7+z*.85)),uC.z+uF.y*z+sd.y*(seed.y-.5)*(1.+z*1.25));p.y+=.10-t*(.28+.2*seed.w);p.x+=.10*sin(t*.9+seed.w*40.);p+=uAway*(.6+.8*seed.w);
 float s=(.0088+.0030*z)*(.55+.9*seed.w*seed.w)*uG*(1.-uGone)*smoothstep(.5,1.2,distance(p,cameraPosition));float a=seed.w*50.+t*(.5+seed.y),b=seed.y*40.+t*.6;vec3 q=vec3(position.x*cos(a)-position.y*sin(a),position.x*sin(a)+position.y*cos(a),position.z);float e=.95*sin(b);q=vec3(q.x*cos(e)+q.z*sin(e),q.y,q.z*cos(e)-q.x*sin(e));vN=vec3(normal.x*cos(e)+normal.z*sin(e),normal.y,normal.z*cos(e)-normal.x*sin(e));vec4 v=viewMatrix*vec4(p,1.);v.xyz+=q*s;vW=p;if(s<1e-5)v=vec4(0.,0.,9.,1.);gl_Position=projectionMatrix*v;}`, fs: /* glsl */`in vec3 vN,vW;void main(){vec3 n=normalize(vN);vec3 c=${C(.95, .014, 250)}*(ambient(vec3(0.,1.,0.))*(1.05+.35*n.y)+uSunC*uSunK*(.10+.14*sat(dot(n,uSun)))+uLampC*uP*(.05+.10*sat(n.x*.5+.5)));oC=vec4(c,1.);}`, uniforms: K }));
}
const ball = () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), mat({ vs: `out vec3 vN,vW;uniform float r;void main(){vN=normal;vec4 w=modelMatrix*vec4(position*r,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fs: `in vec3 vN,vW;uniform float a;void main(){float f=sat(dot(normalize(vN),normalize(cameraPosition-vW)));oC=vec4(${C(.84, .12, 72)}*a*f*f*f,1.);}`, uniforms: { a: { value: 0 }, r: { value: .1 } }, opts: { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } })); // the candle in the muff
// how far the light has run over the snow after T seconds. 0: the church, over the whole town; 1: the muff, the street around her
const reach = [T => 60 * T + 32 * T * T, T => 22 * (1 - Math.exp(-T * .8))], LAST = [4.2, 3.4], K0 = [.55, .42];
export class Magic {
  constructor(x) { // x: { hero, sparks, sound, G, view, cam, look() }
    this.x = x; this.t = -1; this.n = 0; this.charge = 0; this.flash = 0; this.lift = 0; this.squash = 0; this.wv = [{ t: -1, r: 0 }, { t: -1, r: 0 }]; this.gleam = 6; this.wind = new V3(); this.blow = 9; this.amber = oklch(.82, .12, 72); U.uMgC.value.copy(this.amber).multiplyScalar(1.1);
    this.group = new THREE.Group(); this.motes = motes(); this.ball = ball(); this.crystals = crystals(); this.motes.name = 'motes'; this.ball.name = 'muff light'; for (const m of [this.motes, this.ball, this.crystals]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 1; } this.ball.renderOrder = 7; this.group.add(this.crystals, this.motes, this.ball); }
  warm(on) { for (const m of [this.crystals, this.motes, this.ball]) m.visible = on; } // so that every shader is ready before the first touch
  get busy() { return this.t >= 0 && this.t < BUSY; } // no second spell while one is under way
  get calm() { return !this.busy && S.uSnowB.value < -.09; } // all the snow is back in the air
  muff(o) { const h = this.x.hero, c = Math.cos(h.yawNow || 0), s = Math.sin(h.yawNow || 0), z = .165; return o.set(h.p.x + s * z, h.p.y + .69 * (1 - this.squash) + this.lift, h.p.z + c * z); }
  cast() { const { hero, sound, cam } = this.x; if (this.busy) return false; this.t = 0; this.n++; this.done = 0; hero.path = []; hero.spin = 0; hero.hopN = 0; hero.tyaw = Math.atan2(cam.position.x - hero.p.x, cam.position.z - hero.p.z); sound.gather(SUCK); return true; }
  tickle() { const { sparks, sound } = this.x, p = this.muff(new V3()); sparks.burst([p.x, p.y + .08, p.z], 6, .5, .4, .012, 72, 1.1); sound.chime(5 + Math.floor(Math.random() * 5)); } // a touch in between is still answered
  hush(at) { const h = this.x.hero.p, f = K.uF.value.set(at.x - h.x, at.z - h.z).normalize(); K.uC.value.set(h.x - f.x * 5.3, h.y + 1.35, h.z - f.y * 5.3); K.uT0.value = U.uTime.value; K.uAway.value.set(0, 0, 0); K.uGone.value = 0; this.crystals.visible = true; this.blow = 9; }
  strike(at) { const { hero, view } = this.x; this.wv[0] = { t: 0, r: 0, x: at.x, z: at.z }; U.uWvC.value[0].copy(this.amber); this.flash = 1; view.kick = .22; this.wind.set(hero.p.x - at.x, 0, hero.p.z - at.z).normalize().multiplyScalar(3.2).setY(.5); this.blow = 0; } // the first stroke lets everything fall again, with a soft breath of wind
  release() { const { hero, sparks, sound, view, G, look } = this.x, p = this.muff(new V3()); this.wv[1] = { t: 0, r: 0, x: p.x, z: p.z }; U.uWvC.value[1].copy(this.amber); this.flash = 1; view.kick = .16; hero.spin = Math.PI * 2; S.uMuff.value.w = 0; S.uSnowB.value = 1.12; sparks.burst([p.x, p.y + .1, p.z], 12, 1.3, .8, .014, 72, 1.8); look(p, 14, 3); sound.release(); G.log.push(['magic', G.phase, +G.time.toFixed(2)]); }
  step(dt) {
    const { hero, sparks, view, G, sound } = this.x, mg = U.uMg.value; let glow = 0;
    if (this.t >= 0) {
      const t = (this.t += dt), w = clamp(t / SUCK), p = this.muff(M.uM.value); mg.set(p.x, p.y, p.z, 0);
      if (t < REL) { S.uMuff.value.set(p.x, p.y, p.z, Math.max(1e-4, w)); if (S.uSnowB.value > -.5) S.uSnowB.value = Math.min(S.uSnowB.value, 1); M.uIn.value = w; M.uOut.value = -1; this.charge = smooth(.1, 1, w); const beat = smooth(SUCK, REL, t); glow = this.charge ** 1.6 * (1 + .2 * beat); this.squash = .02 * smooth(0, .3, t) + .015 * beat; this.lift = 0; if (t > SUCK) sound.still(true); }
      else { if (!this.done) { this.done = 1; sound.still(false); this.release(); } const T = t - REL; M.uOut.value = T; this.charge = 0; glow = 1.2 * Math.exp(-T * 1.5); this.squash = -.02 * Math.exp(-T * 7); this.lift = 0; }
      this.motes.visible = t < REL + 3.05; const vis = glow > .01 && view.cur > .8; this.ball.visible = vis; this.ball.position.copy(p); this.ball.material.uniforms.a.value = glow * .5; this.ball.material.uniforms.r.value = .11 + .07 * Math.min(1.3, glow);
      if (t > BUSY) { this.t = -1; this.lift = this.squash = 0; this.motes.visible = this.ball.visible = false; S.uMuff.value.w = 0; }
    }
    if (S.uSnowB.value > -.5 && S.uMuff.value.w <= 0) { this.since = this.t >= 0 ? this.t : (this.since || 0) + dt; S.uSnowB.value = 1.12 - 1.24 * clamp((this.since - SNOW0) / (SNOW1 - SNOW0)); if (S.uSnowB.value < -.1) S.uSnowB.value = -1; this.soft = 1; }
    if (this.soft > 0 && S.uSnowB.value === -1) this.soft = Math.max(0, this.soft - dt / 9); S.uSoft.value = smooth(0, .8, this.soft || 0); // the first snow after it comes down in soft big flakes
    // a small gleam now and then: "there is something in my muff"
    if (!this.busy) { this.gleam -= dt; if (this.gleam < 0) { this.gleam = 5.5 + Math.random() * 3; this.gl = 1.2; if (view.idle > 3 && (G.phase === 'play' || G.phase === 'fest') && !view.cine) { const p = this.muff(new V3()); sparks.burst([p.x, p.y + .1, p.z], 3, .3, .4, .008, 72, 1.5); } } if (this.gl > 0 && G.phase !== 'hush') { this.gl -= dt; const p = this.muff(new V3()); mg.set(p.x, p.y, p.z, 0); glow = .22 * Math.sin(Math.PI * clamp(this.gl / 1.2)); } }
    mg.w = glow * .45; this.flash = Math.max(0, this.flash - dt * .9);
    for (const [i, w] of this.wv.entries()) { const u = U.uWv.value[i]; if (w.t < 0) { u.w = 0; continue; } w.t += dt; w.r = reach[i](w.t); u.set(w.x, w.z, w.r, K0[i] * smooth(0, .3, w.t) * (1 - smooth(LAST[i] - 2, LAST[i], w.t))); if (w.t > LAST[i]) { w.t = -1; u.w = 0; } }
    if (this.blow < 6) { this.blow += dt; const k = Math.exp(-this.blow * 1.1) * (this.blow < 4 ? 1 : 0); S.uWind.value.copy(this.wind).multiplyScalar(k); S.uOff.value.addScaledVector(S.uWind.value, dt); K.uAway.value.addScaledVector(S.uWind.value, dt * .8); }
    if (this.crystals.visible) { K.uG.value = G.phase === 'hush' ? G.hold : 1; K.uGone.value = G.phase === 'hush' ? 0 : smooth(.8, 2.6, this.blow); if (G.phase !== 'hush' && this.blow > 2.6) this.crystals.visible = false; } S.uBig.value = Math.max(G.hold, this.blow < 5 ? Math.exp(-this.blow * 1.1) : 0);
  }
}
