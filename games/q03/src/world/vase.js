// 虹のしずくがたまるガラスの器。1回すべるごとに、その色の層が1つ増える。
import * as THREE from 'three';
import { VASE } from '../core/layout.js';
import { U, tint } from './tint.js';
import { Kit, col, xf } from './kit.js';
import { smooth } from '../core/m.js';
const PROF = [[.03, .82], [.2, .86], [.42, .98], [.66, 1.2], [.83, 1.5], [.9, 1.85], [.9, 2.2], [.93, 2.5], [1.04, 2.78], [1.2, 2.98]], Y0 = .88, Y1 = 2.72;
const rad = y => { let i = 0; while (i < PROF.length - 2 && PROF[i + 1][1] < y) i++; const a = PROF[i], b = PROF[i + 1], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, t)); };
export class Vase {
  constructor(scene) {
    this.g = new THREE.Group(); this.g.position.set(...VASE); scene.add(this.g); const k = new Kit(), G = '#ffcb5e', W = '#fff3ea';
    k.lathe([[0, .0], [1.12, 0], [1.14, .1], [1.05, .17], [.9, .2], [.86, .3], [.7, .36], [.4, .42], [.2, .5], [.13, .6], [.17, .7], [.3, .78], [.26, .84], [0, .86]], (x, y) => col('#f4cfd8', W, smooth(0, .5, y)), 7, [0, 0, 0], 56); for (const [r, y, t] of [[1.1, .13, .035], [.86, .27, .03], [.16, .62, .04], [.29, .78, .03]]) k.torus(r, t, G, 7, [0, y, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.ball(.07, ['#ff8fb0', '#ffd35c', '#8fd8ff', '#c9a6ff'][i % 4], 7, [Math.sin(a) * .98, .21, Math.cos(a) * .98], [1, .75, 1], 12); }
    const base = new THREE.Mesh(k.geo(), tint({ roughness: .4 }, { nopop: 1 })); base.castShadow = base.receiveShadow = true; this.g.add(base);
    this.u = { uLevel: { value: 0 }, uSwirl: { value: 0 }, uTime: U.uTime, uHue: U.uHue, uNight: U.uNight, uFull: { value: 0 }, uFill: { value: new THREE.Vector4() } };
    // 中身：内壁に沿う回転体。水面は頂点を液面の高さへ畳んで作る
    const pts = []; for (let i = 0; i <= 44; i++) { const y = Y0 + (Y1 + .05 - Y0) * i / 44; pts.push(new THREE.Vector2(rad(y) - .045, y)); } const lg = new THREE.LatheGeometry(pts, 56);
    const vs = 'uniform float uLevel,uTime,uSwirl; varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vec3 p = position; float a = atan(p.x,p.z); float top = mix(' + Y0.toFixed(2) + ',' + Y1.toFixed(2) + ',uLevel) + (sin(a*2.+uTime*2.2)*.5+sin(a*3.-uTime*3.1)*.35)*(.012+.05*uSwirl); p.y = min(p.y, top); vP = p; vec4 w = modelMatrix*vec4(p,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition-w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }';
    const lay = `\n#ifndef sq2\n#define sq2(x) ((x)*(x))\n#endif\nuniform vec3 uHue[8]; uniform float uTime,uSwirl,uNight,uFull,uLevel; varying vec3 vP; varying vec3 vN; varying vec3 vV; vec3 layer(float y, float a){ float t = (y-${Y0.toFixed(2)})/${(Y1 - Y0).toFixed(2)}*7. + (sin(a*3.+uTime*.8)*.05+sin(a*5.-uTime*1.1)*.035)*(1.+uSwirl*3.); float i = clamp(floor(t),0.,6.); float f = t-i; vec3 c = uHue[int(i)]; if (i<6.) c = mix(c, uHue[int(i)+1], smoothstep(.86,1.,f)*.5); if (i>0.) c = mix(c, uHue[int(i)-1], smoothstep(.14,0.,f)*.5); return c; }`;
    this.liq = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vs, fragmentShader: lay + `void main(){ float a = atan(vP.x,vP.z); vec3 c = layer(vP.y,a); float nv = max(0.,dot(normalize(vN),vV)); float bub = 0.; for (int i=0;i<3;i++){ float s = 7.+float(i)*4.; vec2 g = vec2(a*s, vP.y*s*1.2 - uTime*(.5+float(i)*.3)); vec2 id = floor(g); float h = fract(sin(dot(id,vec2(12.98,78.2)))*43758.5); vec2 q = fract(g)-.5; bub += smoothstep(.22,.1,length(q-vec2(h-.5)*.4))*step(.8,h); } vec3 L = normalize(vec3(-.45,.75,.5)); float d = .74+.34*max(0.,dot(normalize(vN),L)); c = c*d*(.9+.35*sq2(nv)) + c*.12 + vec3(1.)*bub*.22; c += pow(max(0.,dot(reflect(-vV,normalize(vN)),L)),40.)*.5; c *= 1.+uNight*.35+uFull*.25; gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.liq.castShadow = true; this.liq.visible = false; this.g.add(this.liq);
    const tg = new THREE.CircleGeometry(1, 56); tg.rotateX(-Math.PI / 2); this.top = new THREE.Mesh(tg, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: 'uniform float uTime,uSwirl; varying vec2 vQ; varying vec3 vV; void main(){ vQ = position.xz; vec3 p = position; float a = atan(p.x,p.z); p.y += (sin(a*2.+uTime*2.2)*.5+sin(a*3.-uTime*3.1)*.35)*(.012+.05*uSwirl)*length(p.xz); vec4 w = modelMatrix*vec4(p,1.); vV = normalize(cameraPosition-w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `uniform vec3 uHue[8]; uniform float uLevel,uTime,uSwirl,uNight; varying vec2 vQ; varying vec3 vV; void main(){ int i = int(clamp(floor(uLevel*7.-.02),0.,6.)); float r = length(vQ), a = atan(vQ.x,vQ.y); vec3 c = uHue[i]; float w = sin(r*22.-uTime*5.+sin(a*3.+uTime)*1.5); c = c*(1.05+.10*w) + vec3(1.)*(.16+.3*uSwirl)*smoothstep(.6,1.,w)*.6 + .10; c = mix(c, vec3(1.), smoothstep(.93,1.,r)*.5); gl_FragColor = vec4(c*(1.+uNight*.3),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.top.visible = false; this.g.add(this.top);
    // ガラス
    const gp = PROF.map(a => new THREE.Vector2(...a)); const curve = new THREE.SplineCurve(gp).getPoints(50); const outer = [...curve, ...curve.slice().reverse().map(p => new THREE.Vector2(p.x - .035, p.y + .01))]; const gg = new THREE.LatheGeometry(outer, 64);
    this.glass = new THREE.Mesh(gg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.u, uSky: { value: new THREE.Color('#dff0ff') } }, vertexShader: 'varying vec3 vN,vV,vP; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec3 vN,vV,vP; uniform vec3 uSky; uniform float uFull,uTime; void main(){ vec3 n=normalize(vN); float nv=abs(dot(n,vV)); float f=pow(1.-nv,2.6); vec3 R=reflect(-vV,n); vec3 L=normalize(vec3(-.45,.75,.5)); float sp=pow(max(0.,dot(R,L)),70.)*1.6; float win=smoothstep(.55,.62,R.y)*smoothstep(-.35,-.55,R.x)*smoothstep(.95,.85,abs(R.y))*.34; float win2=smoothstep(.25,.3,R.y)*smoothstep(.75,.7,R.y)*smoothstep(.68,.75,R.x)*.22; vec3 ir = .5+.5*cos(6.283*(nv*1.2+vP.y*.15+vec3(0.,.33,.67))); vec3 c=mix(uSky,ir,.28*f)+vec3(sp); float rim=smoothstep(2.86,2.96,vP.y); float a=clamp(.07+f*.62+sp+win+win2+rim*.35,0.,.95); gl_FragColor=vec4(c+win+rim*.12,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.glass.renderOrder = 4; this.g.add(this.glass); this.level = 0; this.goal = 0; this.swirl = 0; this.full = 0;
  }
  get mouth() { return [VASE[0], VASE[1] + Math.max(1.1, Y0 + (Y1 - Y0) * this.level), VASE[2]]; }
  splash() { this.swirl = Math.min(1, this.swirl + .22); }
  update(dt) {
    this.level += (this.goal - this.level) * (1 - Math.exp(-dt * 2.6)); this.swirl *= Math.exp(-dt * 1.3); this.u.uLevel.value = this.level; this.u.uSwirl.value = this.swirl; this.u.uFull.value += (this.full - this.u.uFull.value) * dt * 2; const on = this.level > .008; this.liq.visible = this.top.visible = on;
    const y = Y0 + (Y1 - Y0) * this.level; this.top.position.y = y - .003; const r = rad(y) - .046; this.top.scale.set(r, 1, r); const b = 1 + Math.sin(U.uTime.value * 14) * .012 * this.swirl; this.g.scale.set(2 - b, b, 2 - b);
  }
}
