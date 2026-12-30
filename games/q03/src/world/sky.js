import * as THREE from 'three';
import { U, HUE, tint } from './tint.js';
import { attr, xf, inst } from './kit.js';
import { baked } from '../core/baked.js';
import { RAINBOW } from '../core/layout.js';
const C = h => new THREE.Color(h);
// 時間帯：朝の白 → 昼 → 金色の夕方 → 星の宵
export const TIMES = [
  { top: '#a9b6dc', mid: '#d8d8ea', hor: '#fbeee6', sun: '#fff0d8', sunI: 2.35, dir: [-.45, .74, .52], hemiT: '#e8ecff', hemiB: '#d8c4c8', hemi: .62, env: .40, exp: 1.0, night: 0 },
  { top: '#3f9cf0', mid: '#8fd0fb', hor: '#e9f7ff', sun: '#fff0cf', sunI: 2.75, dir: [-.4, .8, .5], hemiT: '#dff0ff', hemiB: '#cfd8a8', hemi: .7, env: .44, exp: 1.02, night: 0 },
  { top: '#5a86dc', mid: '#f3b8a8', hor: '#ffe2b0', sun: '#ffce8a', sunI: 3.0, dir: [-.66, .52, .5], hemiT: '#e6dcff', hemiB: '#dba88a', hemi: .62, env: .40, exp: 1.02, night: .3 },
  { top: '#2a2f78', mid: '#7a62b8', hor: '#f3a9b6', sun: '#ffb9a0', sunI: 2.0, dir: [-.62, .55, .55], hemiT: '#a99cf0', hemiB: '#a87aa8', hemi: .9, env: .42, exp: 1.05, night: 1 },
].map(t => ({ ...t, top: C(t.top), mid: C(t.mid), hor: C(t.hor), sun: C(t.sun), hemiT: C(t.hemiT), hemiB: C(t.hemiB), dir: new THREE.Vector3(...t.dir).normalize() }));
const PTOP = C('#cfcfe2'), PMID = C('#e6e0ea'), PHOR = C('#f8eeea');
export class Sky {
  constructor(scene, renderer) {
    this.u = { uTop: { value: C('#fff') }, uMid: { value: C('#fff') }, uHor: { value: C('#fff') }, uSunC: { value: C('#fff') }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uNight: U.uNight, uTime: U.uTime };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position,1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform vec3 uTop,uMid,uHor,uSunC,uSun; uniform float uNight,uTime;
      vec3 h3(vec2 p){ return fract(sin(vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9))))*43758.5453); }
      void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(uHor, uMid, smoothstep(-.02,.24,y)); c = mix(c, uTop, smoothstep(.16,.72,y)); float s = max(0.,dot(d,normalize(uSun))); c += uSunC*(pow(s,6.)*.10 + pow(s,90.)*.35); 
      if (uNight > .02 && y > .03) { vec2 g = vec2(atan(d.x,-d.z)*16., asin(y)*17.); vec2 id = floor(g); vec3 h = h3(id); vec2 q = fract(g)-.5-(h.xy-.5)*.6; float r = .035+.07*h.z*h.z; float tw = .6+.4*sin(uTime*(1.+h.x*2.)+h.y*20.); float st = smoothstep(r,r*.2,length(q)) + .5*smoothstep(r*3.2,0.,abs(q.x))*smoothstep(r*.35,0.,abs(q.y))*step(.8,h.z) + .5*smoothstep(r*3.2,0.,abs(q.y))*smoothstep(r*.35,0.,abs(q.x))*step(.8,h.z); c += vec3(1.,.95,.85)*st*tw*step(.52,h.x)*uNight*smoothstep(.04,.3,y); }
      gl_FragColor = vec4(c,1.); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), m); this.dome.renderOrder = -10; this.dome.frustumCulled = false; scene.add(this.dome);
    // 環境光（映り込み）用のやわらかい空
    const es = new THREE.Scene(), em = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 d=normalize(p);vec3 c=mix(vec3(.62,.58,.56),vec3(1.05,1.0,.98),smoothstep(-.25,.1,d.y));c=mix(c,vec3(.72,.86,1.12),smoothstep(.1,.8,d.y));c+=vec3(3.2,2.8,2.2)*smoothstep(.86,.97,dot(d,normalize(vec3(-.5,.72,.5))));c+=vec3(.9,.95,1.1)*smoothstep(.8,.95,dot(d,normalize(vec3(.8,.35,.3))));gl_FragColor=vec4(c,1.);}' }); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), em)); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(es, .03).texture;
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.normalBias = .035; this.sun.shadow.bias = -.0004; this.sun.shadow.radius = 4; const k = this.sun.shadow.camera; k.near = 1; k.far = 90; this.hemi = new THREE.HemisphereLight('#fff', '#ccc', .8); scene.add(this.sun, this.sun.target, this.hemi); this.scene = scene; scene.fog = new THREE.Fog('#fff', 34, 120); this.r = renderer;
    // 雲
    const cm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, envMapIntensity: .7, fog: true }); cm.onBeforeCompile = s => { s.uniforms.uCl = this.cl = { value: C('#fff') }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#ifndef sq2\n#define sq2(x) ((x)*(x))\n#endif\nuniform vec3 uCl;').replace('#include <opaque_fragment>', 'float f = sq2(1.-saturate(dot(normal,normalize(vViewPosition)))); outgoingLight = outgoingLight*mix(vec3(.93,.92,.97),uCl,.55) + uCl*(.12+.35*f);\n#include <opaque_fragment>'); }; this.cl = { value: C('#fff') };
    this.clouds = [[-30, 12, -46, 4.6, 1], [-13, 17.5, -50, 5.4, 2], [21, 14, -50, 5.0, 1], [38, 17, -44, 5.0, 2], [5, 25, -56, 6.4, 1], [-48, 19, -46, 5.6, 2], [52, 10, -50, 4.6, 1]].map(([x, y, z, s, k], i) => { const g = baked('cloud' + k); g.deleteAttribute('color'); const me = new THREE.Mesh(g, cm); me.position.set(x, y, z); me.scale.setScalar(s); me.rotation.y = i * .7 % .6 - .3; me.userData.x = x; me.userData.v = .12 + i % 3 * .05; scene.add(me); return me; });
    this.liftCloud = new THREE.Mesh(baked('cloud2'), cm); this.liftCloud.geometry.deleteAttribute('color'); this.liftCloud.castShadow = true; this.liftCloud.visible = false; scene.add(this.liftCloud);
    this.t = 0; this.target = 0; this.focus = new THREE.Vector3();
  }
  update(dt, focus) {
    this.t += (this.target - this.t) * (1 - Math.exp(-dt * .55)); const i = Math.min(TIMES.length - 2, Math.floor(this.t)), f = Math.min(1, this.t - i), a = TIMES[i], b = TIMES[i + 1], N = k => a[k] + (b[k] - a[k]) * f, L = (o, k) => o.copy(a[k]).lerp(b[k], f);
    const w = THREE.MathUtils.smoothstep(U.uWave.value[4], 2, 34), wy = THREE.MathUtils.smoothstep(U.uWave.value[2], 2, 26); // 青の波が届くと空が青く、黄の波で日ざしが金色に
    const pale = (o, k, p) => { L(o, k); const g = Math.max(w, THREE.MathUtils.smoothstep(this.t, 1.6, 2.4)); o.lerp(p, (1 - g) * .86); };
    pale(this.u.uTop.value, 'top', PTOP); pale(this.u.uMid.value, 'mid', PMID); pale(this.u.uHor.value, 'hor', PHOR); L(this.sun.color, 'sun').lerp(C('#fdeeea'), (1 - wy) * .75); this.u.uSunC.value.copy(this.sun.color); this.sun.intensity = N('sunI'); L(this.hemi.color, 'hemiT').lerp(C('#d6ccff'), (1 - w) * .7); L(this.hemi.groundColor, 'hemiB').lerp(C('#e0c4e0'), (1 - THREE.MathUtils.smoothstep(U.uWave.value[3], 2, 26)) * .8); this.hemi.intensity = N('hemi'); this.scene.environmentIntensity = N('env'); this.r.toneMappingExposure = N('exp'); U.uNight.value = N('night');
    const dir = this.dir = a.dir.clone().lerp(b.dir, f).normalize(); this.u.uSun.value.set(-.35, .34, -.86); this.scene.fog.color.copy(this.u.uHor.value).lerp(this.u.uMid.value, .35); this.cl.value.copy(this.u.uHor.value).lerp(C('#ffffff'), .35);
    this.focus.lerp(focus, 1 - Math.exp(-dt * 3)); const s = this.shadowR || 14, k = this.sun.shadow.camera; if (k.right !== s) { k.left = k.bottom = -s; k.right = k.top = s; k.updateProjectionMatrix(); }
    // 影のちらつき防止：影の1画素単位で中心を動かす
    const tx = 2 * s / 2048, right = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(right), p = this.focus, u = Math.round(p.dot(right) / tx) * tx, v = Math.round(p.dot(up) / tx) * tx, c = right.multiplyScalar(u).add(up.multiplyScalar(v)).add(dir.clone().multiplyScalar(p.dot(dir))); this.sun.target.position.copy(c); this.sun.position.copy(c).addScaledVector(dir, 45); this.sun.target.updateMatrixWorld();
    for (const c of this.clouds) { c.position.x += c.userData.v * dt; if (c.position.x > 60) c.position.x = -60; }
  }
}
// 空の虹。1色ずつ、器の側から弧を描いて架かる。まだの色は、うっすら白い道筋だけ見える。
export class Arch {
  constructor(scene) {
    const T = RAINBOW, n = 96, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const f = T.at(T.length * i / n), N = new THREE.Vector3(...f.n), p = f.p; for (let j = 0; j <= 14; j++) { const w = (j / 14 - .5) * 2.7; pos.push(p[0] + N.x * w, p[1] + N.y * w, p[2]); uv.push(i / n, j / 14); } } for (let i = 0; i < n; i++) for (let j = 0; j < 14; j++) { const a = i * 15 + j; idx.push(a, a + 1, a + 16, a, a + 16, a + 15); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.fill = new Float32Array(7); this.u = { uFill: { value: this.fill }, uHue: U.uHue, uTime: U.uTime, uAll: { value: 0 }, uFade: { value: 1 } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `\n#ifndef sq2\n#define sq2(x) ((x)*(x))\n#endif\nvarying vec2 vU; uniform float uFill[7],uTime,uAll,uFade; uniform vec3 uHue[8];
      void main(){ float b = (1.-vU.y)*7.; int i = int(clamp(floor(b),0.,6.)); float f = fract(b); float e = .82+.18*smoothstep(0.,.10,f)*smoothstep(1.,.90,f); float x = 1.-vU.x; float k = smoothstep(uFill[i]+.004, uFill[i]-.03, x); float head = exp(-sq2((x-uFill[i])/.018))*step(.001,uFill[i])*step(uFill[i],1.02);
      vec3 hu = mix(uHue[i], uHue[int(min(6., floor(b)+1.))], smoothstep(.5,1.,f)*.45); hu = mix(hu, uHue[int(max(0., floor(b)-1.))], smoothstep(.5,0.,f)*.45); vec3 c = mix(vec3(1.,.985,1.), hu, .22+.62*k); float foot = smoothstep(0.,.10,vU.x)*smoothstep(1.,.93,vU.x); float shim = .92+.08*sin(vU.x*60.-uTime*2.+b); vec3 o = c*shim*(1.02+.25*uAll) + vec3(1.,.96,.85)*head*1.2; float a = (.34*e + k*(.44+.2*uAll) + head*.6)*foot*uFade; float edge = smoothstep(0.,.07,vU.y)*smoothstep(1.,.93,vU.y); gl_FragColor=vec4(o,a*edge); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.mesh.renderOrder = 3; scene.add(this.mesh); this.goal = new Float32Array(7);
  }
  update(dt) { for (let i = 0; i < 7; i++) if (this.fill[i] < this.goal[i]) this.fill[i] = Math.min(this.goal[i], this.fill[i] + dt * .42); }
}
