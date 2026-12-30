// 4つの時刻の光。段階が進むと、数秒かけて次の光へうつる
import * as THREE from 'three'; import { U } from './gfx.js'; import { okv } from './oklch.js'; import { lerp, ss } from './core/terrain.js';
const S = (az, el) => new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
export const MOON = [-1.20, .50], moonDir = S(...MOON);   // 夜の光は月から来る
// tone 0=肌や白い布の地の色を日なた用に落とす, 1=落とさない
// az/el 太陽の向き, sun/sky/gnd, fogA(太陽側) fogB(反対側), fog 濃さ
export const LIGHTS = [
  { sun: S(-2.15, .66), sc: okv(.955, .050, 85, 3.3), sky: okv(.84, .038, 215, 1.05), gnd: okv(.66, .060, 112, .60), fA: okv(.95, .045, 90, 1.05), fB: okv(.80, .045, 175, .72), fog: .0135, top: okv(.80, .070, 232), hor: okv(.95, .035, 95, 1.05), vol: .50, exp: .98, sat: 1.14, glow: 0, tone: 0, night: 0, pl: 0, shad: [.002, -.014], hi: [.002, .012], bloom: .055 },
  { sun: S(-2.45, .92), sc: okv(.965, .058, 86, 3.55), sky: okv(.84, .050, 232, 1.10), gnd: okv(.68, .075, 116, .66), fA: okv(.94, .055, 96, 1.0), fB: okv(.78, .055, 205, .70), fog: .0095, top: okv(.72, .105, 242), hor: okv(.93, .040, 215, 1.0), vol: .42, exp: .92, sat: 1.15, glow: 0, tone: 0, night: 0, pl: 0, shad: [.002, -.018], hi: [.002, .012], bloom: .05 },
  { sun: S(-2.60, .44), sc: okv(.88, .098, 62, 4.3), sky: okv(.80, .055, 322, 1.18), gnd: okv(.66, .066, 62, .68), fA: okv(.90, .095, 58, 1.18), fB: okv(.76, .070, 340, .80), fog: .0105, top: okv(.66, .095, 300), hor: okv(.88, .105, 45, 1.05), vol: .50, exp: 1.02, sat: 1.12, glow: .30, tone: .75, night: .12, pl: .55, shad: [.010, -.022], hi: [.006, .014], bloom: .075 },
  { sun: S(...MOON), sc: okv(.84, .070, 254, 1.42), sky: okv(.62, .085, 268, .56), gnd: okv(.45, .060, 272, .30), fA: okv(.60, .080, 262, .36), fB: okv(.42, .080, 280, .22), fog: .015, top: okv(.33, .105, 274, .80), hor: okv(.55, .100, 264, .62), vol: .42, exp: 1.22, sat: .98, glow: 2.1, tone: .9, night: 1, pl: 1.25, shad: [.0, -.020], hi: [.006, .014], bloom: .19 },
];
export class Light {
  constructor(world, post) { this.w = world; this.p = post; this.cur = 0; this.from = 0; this.k = 1; this.glow = 0; this.pl = 0; this.apply(0, 0, 1); }
  go(i, sec = 5) { if (i === this.cur) return; this.from = this.cur; this.cur = i; this.k = 0; this.sec = sec; }
  update(dt) { if (this.k >= 1) return false; this.k = Math.min(1, this.k + dt / this.sec); this.apply(this.from, this.cur, ss(0, 1, this.k)); return true; }
  apply(a, b, t) {
    const A = LIGHTS[a], B = LIGHTS[b], f = k => lerp(A[k], B[k], t), c = (u, k) => u.value.lerpVectors(A[k], B[k], t); c(U.uSun, 'sun'); U.uSun.value.normalize(); U.uTone.value = f('tone'); c(U.uSunCol, 'sc'); c(U.uSky, 'sky'); c(U.uGnd, 'gnd'); c(U.uFogA, 'fA'); c(U.uFogB, 'fB'); U.uFogP.value.x = f('fog'); U.uGlow.value = this.glow = f('glow'); this.pl = f('pl'); const s = this.w.su; c(s.uTop, 'top'); c(s.uHor, 'hor'); const n = f('night'); s.uSunS.value = 1 - n * .92; this.w.moonU.uN.value = n; this.w.moon.visible = this.w.stars.m.visible = n > .05; this.w.moonT.off = n < .5; const cu = this.w.cloudU; cu.uCl.value.copy(U.uSunCol.value).multiplyScalar(.26).addScaledVector(U.uSky.value, .22); cu.uCs.value.copy(U.uSky.value).multiplyScalar(.72);
    const F = this.p.uF; F.uExp.value = f('exp'); F.uSat.value = f('sat'); F.uBloom.value = f('bloom'); F.uShad.value.set(lerp(A.shad[0], B.shad[0], t), lerp(A.shad[1], B.shad[1], t)); F.uHi.value.set(lerp(A.hi[0], B.hi[0], t), lerp(A.hi[1], B.hi[1], t)); this.p.uV.uVol.value = f('vol');
  }
}
