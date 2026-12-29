// 空と光。day 0=朝 1=金色の午後 2=夕日 3=星の出はじめ
import * as THREE from 'three';
import { GLSL_NOISE, clamp, lch, mix, smooth } from './util.js';

const k = (a, s = 1) => a.map(v => v * s);
const PAL = [
  { top: lch(.58, .125, 248), mid: lch(.74, .1, 238), hor: lch(.92, .045, 218), glow: k(lch(.95, .05, 90), .25), sun: k(lch(.98, .045, 88), 1.28), sky: k(lch(.84, .065, 240), .62), gnd: k(lch(.78, .07, 125), .38), chi: k(lch(.96, .02, 235), .62), clo: k(lch(.82, .045, 245), .5), fog: lch(.85, .075, 230), dir: [-.62, .74, .46], ex: 1.0, bloom: .06, haze: .00115, star: 0, sea: lch(.6, .11, 222), deep: lch(.42, .1, 240) },
  { top: lch(.56, .12, 256), mid: lch(.79, .07, 240), hor: lch(.94, .08, 72), glow: k(lch(.9, .11, 68), .7), sun: k(lch(.95, .085, 78), 1.36), sky: k(lch(.82, .06, 260), .55), gnd: k(lch(.82, .07, 75), .4), chi: k(lch(.95, .04, 40), .64), clo: k(lch(.82, .06, 335), .5), fog: lch(.89, .08, 62), dir: [-.78, .5, -.1], ex: 1.0, bloom: .08, haze: .0015, star: 0, sea: lch(.62, .08, 215), deep: lch(.44, .08, 245) },
  { top: lch(.42, .12, 283), mid: lch(.66, .14, 5), hor: lch(.83, .15, 62), glow: k(lch(.8, .17, 55), 1.35), sun: k(lch(.8, .16, 52), 1.75), sky: k(lch(.64, .12, 320), .6), gnd: k(lch(.72, .12, 40), .5), chi: k(lch(.66, .12, 345), .42), clo: k(lch(.48, .1, 305), .42), fog: lch(.74, .125, 40), dir: [.0, .125, -1], ex: 1.0, bloom: .13, haze: .0021, star: .15, sea: lch(.6, .13, 40), deep: lch(.36, .1, 300) },
  { top: lch(.27, .09, 278), mid: lch(.45, .12, 320), hor: lch(.72, .13, 35), glow: k(lch(.68, .17, 35), .8), sun: k(lch(.68, .15, 30), .8), sky: k(lch(.52, .1, 295), .62), gnd: k(lch(.55, .09, 330), .42), chi: k(lch(.52, .1, 315), .42), clo: k(lch(.36, .08, 290), .42), fog: lch(.52, .1, 330), dir: [.0, .02, -1], ex: 1.05, bloom: .14, haze: .0030, star: 1, sea: lch(.45, .1, 320), deep: lch(.28, .08, 285) },
];

const s0 = new THREE.Color();
export class Sky {
  constructor(scene) {
    const C = () => ({ value: new THREE.Color() }), V = () => ({ value: new THREE.Vector3() }), F = v => ({ value: v }); this.day = 0; this.dayTo = 0; this.t = 0;
    this.shared = { uTime: F(0), uWind: F(.4), uSunDir: V(), uSunCol: C(), uFog: C(), uHaze: F(.002), uGlow: C(), uCloudHi: C(), uCloudLo: C(), uRim: C(), uGlowUp: F(0), uSea: C(), uDeep: C(), uTop: C(), uMid: C(), uHor: C(), uStar: F(0), uRain: F(0), uVeil: F(0), uVeilC: C() };
    scene.fog = this.fog = new THREE.FogExp2(0xffffff, .002);
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(2048, 2048); s.bias = -.0006; s.normalBias = .05; s.radius = 3; scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(this.hemi);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: this.shared, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform vec3 uTop,uMid,uHor,uGlow,uSunDir,uSunCol,uFog; uniform vec3 uVeilC; uniform float uTime,uStar,uRain,uVeil;
${GLSL_NOISE}
void main(){ vec3 d=normalize(vD); float h=d.y; vec3 c=mix(uHor,uMid,smoothstep(0.,.22,h)); c=mix(c,uTop,smoothstep(.12,.72,h)); c=mix(c,uFog,smoothstep(.02,-.06,h));
 vec3 s=normalize(uSunDir); float m=max(dot(d,s),0.); vec3 q=normalize(vec3(d.x,d.y*1.6,d.z)),s2=normalize(vec3(s.x,s.y*1.6,s.z)); float m2=max(dot(q,s2),0.);
 c+=uGlow*(pow(m2,5.)*.28+pow(m,40.)*.42);
 // 高い空のすじ雲
 vec2 p=d.xz/(max(h,.0)+.16); float w=vn3(vec3(p.x*.55+uTime*.006,p.y*1.9,1.))*.55+vn3(vec3(p.x*1.6+uTime*.01,p.y*5.2,4.))*.3+vn3(vec3(p.x*4.,p.y*13.,7.))*.15;
 float ci=smoothstep(.52,.86,w)*smoothstep(.02,.16,h)*.55; vec3 cc=mix(vec3(1.),uSunCol*.8+uGlow*.5,.55); c=mix(c,cc*.92,ci);
 // 太陽
 float di=acos(clamp(dot(d,s),-1.,1.)); c+=uSunCol*(smoothstep(.052,.046,di)*2.6+exp(-di*26.)*.8)*smoothstep(-.01,.012,h+.012);
 // 虹
 if(uRain>.003){ vec3 rc=normalize(vec3(.16,-.32,-1.)); float a=acos(clamp(dot(d,rc),-1.,1.)); float t=(a-.50)/.085; if(t>-.3&&t<1.3){ vec3 hue=clamp(abs(fract(vec3(0.,.667,.333)+(1.-t)*.78)*6.-3.)-1.,0.,1.); hue=mix(vec3(dot(hue,vec3(.33))),hue,.8); float e=smoothstep(-.12,.2,t)*smoothstep(1.12,.8,t); c=mix(c,c*.72+hue*.62,e*uRain*smoothstep(-.02,.1,h)); } }
 if(uStar>.01){ vec3 z=d*70.; float r=h31(floor(z)); float tw=.6+.4*sin(uTime*(1.+r*3.)+r*40.); c+=uStar*step(.972,r)*smoothstep(.3,.0,length(fract(z)-.5))*tw*vec3(1.,.93,.85)*1.2*smoothstep(.16,.5,h); }
 gl_FragColor=vec4(mix(c,uVeilC,uVeil),1.); }` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; scene.add(this.mesh); this.update(0);
  }
  update(dt) {
    this.t += dt; const d = clamp(this.day, 0, 3), i = Math.min(2, Math.floor(d)), t = d - i, A = PAL[i], B = PAL[i + 1], u = this.shared, L = (a, b) => a.map((v, j) => mix(v, b[j], t)), set = (n, key) => u[n].value.setRGB(...L(A[key], B[key]));
    for (const [n, key] of [['uTop', 'top'], ['uMid', 'mid'], ['uHor', 'hor'], ['uGlow', 'glow'], ['uSunCol', 'sun'], ['uFog', 'fog'], ['uCloudHi', 'chi'], ['uCloudLo', 'clo'], ['uSea', 'sea'], ['uDeep', 'deep']]) set(n, key);
    const D = u.uSunDir.value.set(...L(A.dir, B.dir)).normalize(); u.uTime.value = this.t; u.uHaze.value = mix(A.haze, B.haze, t); this.fog.density = u.uHaze.value; u.uStar.value = mix(A.star, B.star, t); const ve = this.veil || 0; if (ve > .001) { u.uVeilC.value.copy(u.uCloudHi.value).add(u.uCloudLo.value).multiplyScalar(.5).add(s0.copy(u.uSunCol.value).multiplyScalar(.3)); { const c = u.uVeilC.value, m = Math.max(c.r, c.g, c.b, 1e-4); c.multiplyScalar(.92 / m).lerp(s0.setRGB(.95, .9, .92), .72); } u.uHaze.value = mix(u.uHaze.value, .055, ve * ve); u.uFog.value.lerp(u.uVeilC.value, Math.min(1, ve * 1.6)); u.uGlow.value.multiplyScalar(1 - ve); } u.uVeil.value = ve * ve * (3 - 2 * ve); this.exposure = mix(A.ex, B.ex, t); this.bloom = mix(A.bloom, B.bloom, t);
    const s = u.uSunCol.value; this.sun.color.copy(s); this.sun.intensity = Math.PI * .92; this.hemi.color.setRGB(...L(A.sky, B.sky)); this.hemi.groundColor.setRGB(...L(A.gnd, B.gnd)); this.hemi.intensity = Math.PI; u.uRim.value.copy(s).multiplyScalar(mix(.22, .5, smooth(.6, 2, d))); this.dir = D;
  }
  // 影は見えている範囲だけを、画素の格子にそろえて映す
  shadow(x, y, z, r) {
    const c = this.sun.shadow.camera; if (Math.abs(c.right - r) > r * .04) { c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 5 + 40; c.updateProjectionMatrix(); }
    const D = this.dir.clone(); D.y = Math.max(D.y, .22); D.normalize(); const st = r / 1024 * 6; x = Math.round(x / st) * st; z = Math.round(z / st) * st; this.sun.target.position.set(x, y, z); this.sun.position.set(x, y, z).addScaledVector(D, r * 2.2 + 18); this.sun.target.updateMatrixWorld();
  }
}
