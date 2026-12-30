// 空・太陽・雲海。時は木が水を飲むたびに 朝0→昼1→夕2→夜3 と進む
import * as THREE from 'three';
import { U, SKY_GLSL, uber } from './uber.js';
import { oklch } from './palette.js';
const K = (L, c, h, k = 1) => new THREE.Color(...oklch(L, c, h)).multiplyScalar(k);
const dir = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
// az: 0が手前(+z)側。横からの光で立体を出す
export const TIMES = [
  { h: K(.90, .080, 45), z: K(.70, .125, 236), b: K(.84, .070, 312), sun: dir(-2.05, .46), sc: K(.93, .090, 68), si: 3.2, amb: K(.84, .065, 275), ai: .62, env: .62, glow: .0, exp: 1.0, star: 0, fog: .0040 },
  { h: K(.90, .060, 218), z: K(.57, .165, 250), b: K(.86, .060, 255), sun: dir(-.95, .92), sc: K(.96, .040, 85), si: 3.5, amb: K(.86, .050, 250), ai: .66, env: .62, glow: .0, exp: .98, star: 0, fog: .0032 },
  { h: K(.80, .150, 48), z: K(.52, .130, 300), b: K(.70, .110, 350), sun: dir(1.95, .30), sc: K(.84, .125, 60), si: 3.3, amb: K(.74, .070, 310), ai: .64, env: .66, glow: .45, exp: 1.02, star: .15, fog: .0042 },
  { h: K(.46, .100, 290), z: K(.25, .085, 275), b: K(.34, .090, 290), sun: dir(-.75, .85), sc: K(.80, .060, 250), si: 1.15, amb: K(.60, .100, 280), ai: .60, env: .85, glow: 1, exp: 1.22, star: 1, fog: .0034 },
];
export class Sky {
  constructor(scene, renderer) {
    this.scene = scene; this.r = renderer; this.t = 0; this.cur = null;
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(2048, 2048); s.camera.near = 1; s.camera.far = 130; s.bias = -.0006; s.normalBias = .035; s.radius = 2.2; scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(this.hemi);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 d; uniform sampler2D uNoise; uniform float uTime,uStar; ${SKY_GLSL}
      void main(){ vec3 n=normalize(d); vec3 c=skyCol(n); float s=max(dot(n,uSunDir),0.); 
       c+=uSunCol*(smoothstep(.99930,.99965,s)*mix(5.,1.6,uStar)+pow(s,700.)*1.2);
       if(n.y>.0){ vec2 q=n.xz/(n.y+.22); float a=texture2D(uNoise,q*vec2(.09,.16)+uTime*.0009).b, b=texture2D(uNoise,q*vec2(.35,.22)-uTime*.0012).r, e=texture2D(uNoise,q*.035+.3).a; float w=smoothstep(.40,.85,a*.75+b*.35)*smoothstep(.25,.62,e)*smoothstep(.02,.22,n.y); vec3 wc=mix(uSkyH,vec3(1.),.35)*(.72+.35*pow(s,3.))+uSunCol*pow(s,8.)*.5; c=mix(c,wc*mix(1.,.55,uStar),w*.72);
        if(uStar>0.){ vec3 k=n*95.; vec3 f=floor(k); float h=fract(sin(dot(f,vec3(12.9,78.2,37.7)))*43758.5); vec3 o=fract(k)-.5; float tw=.6+.4*sin(uTime*(1.+h*3.)+h*40.); c+=vec3(.9,.9,1.)*step(.985,h)*smoothstep(.32,.02,length(o))*tw*uStar*(1.-w)*2.2*(.4+fract(h*77.)); float mw=texture2D(uNoise,q*.12+.2).r; float band=exp(-pow(dot(n,normalize(vec3(.5,-.55,.65)))*3.4,2.)); c+=vec3(.42,.38,.62)*band*mw*uStar*.16; } }
       gl_FragColor=vec4(c,1.); }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), domeM); this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    // 雲海：同心円の格子を頂点で盛り上げ、画素で細かな綿の凹凸を足す
    const rings = 84, seg = 144, pos = [], ix = []; for (let i = 0; i <= rings; i++) { const r = 6 + Math.pow(i / rings, 2.2) * 620; for (let j = 0; j < seg; j++) { const a = (j + (i % 2) * .5) / seg * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, c = a + seg, d = b + seg; if (i % 2) ix.push(a, b, d, a, d, c); else ix.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
    const H = `float hh(vec2 p){ vec2 q=p*.0042+vec2(uTime*.0006,uTime*.0003); float a=texture2D(uNoise,q).b, b=texture2D(uNoise,q*2.7+.3).b, c=texture2D(uNoise,q*.45).r; return (a*a*11.+b*3.6)*(.35+c*1.1); }`;
    this.sea = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: `uniform sampler2D uNoise; uniform float uTime; varying vec3 w; varying float hv; ${H} void main(){ vec3 p=position; hv=hh(p.xz); p.y+=hv; w=(modelMatrix*vec4(p,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `uniform sampler2D uNoise; uniform float uTime,uStar; uniform vec3 uAmb; varying vec3 w; varying float hv; ${SKY_GLSL} ${H}
      float fh(vec2 p){ return hh(p)+texture2D(uNoise,p*.031+uTime*.0011).b*2.1+texture2D(uNoise,p*.083).b*.7; }
      void main(){ vec3 V=cameraPosition-w; float l=length(V); V/=l; float e=.5+l*.012; float h=fh(w.xz); vec3 N=normalize(vec3(h-fh(w.xz+vec2(e,0.)),e*1.15,h-fh(w.xz+vec2(0.,e)))); float nl=dot(N,uSunDir); float w1=clamp(nl*.62+.38,0.,1.); float cav=smoothstep(1.,12.,h); vec3 sh=mix(uSkyB*.62,uSkyZ,.25)*(.62+.38*cav); vec3 li=uSunCol*vec3(1.,.985,.97); vec3 c=mix(sh,mix(li,vec3(1.),.2)*mix(.98,.42,uStar),w1*w1*(.35+.65*cav)); float s=max(dot(-V,uSunDir),0.); c+=uSunCol*pow(s,6.)*.35*cav; c+=uSkyH*pow(1.-max(dot(N,V),0.),3.)*.16; gl_FragColor=vec4(applyFog(c,w+vec3(0.,40.,0.),cameraPosition),1.); }` }));
    this.sea.position.y = -25; this.sea.frustumCulled = false; this.sea.renderOrder = -5; scene.add(this.sea);
    this.pm = new THREE.PMREMGenerator(renderer); this.envScene = new THREE.Scene(); this.envDome = new THREE.Mesh(this.dome.geometry, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 d; ${SKY_GLSL} void main(){ vec3 n=normalize(d); vec3 c=skyCol(n); c=mix(c,mix(uSkyB,vec3(.95,.9,.86),.35)*.72,smoothstep(.03,-.12,n.y)); float s=max(dot(n,uSunDir),0.); c+=uSunCol*pow(s,120.)*3.; gl_FragColor=vec4(min(c,vec3(4.)),1.); }` })); this.envScene.add(this.envDome);
    this.set(0);
  }
  set(t) { // t: 0..3 小数で補間
    this.t = t; const i = Math.min(TIMES.length - 1, Math.floor(t)), j = Math.min(TIMES.length - 1, i + 1), f = t - i, a = TIMES[i], b = TIMES[j]; const L = (x, y) => x + (y - x) * f, CL = (u, k) => u.value.copy(a[k]).lerp(b[k], f);
    CL(U.uSkyH, 'h'); CL(U.uSkyZ, 'z'); CL(U.uSkyB, 'b'); U.uSunDir.value.copy(a.sun).lerp(b.sun, f).normalize(); if (U.uSunDir.value.y < .2) { U.uSunDir.value.y = .2; U.uSunDir.value.normalize(); } U.uSunCol.value.copy(a.sc).lerp(b.sc, f).multiplyScalar(L(a.star, b.star) > .5 ? .7 : 1); U.uAmb.value.copy(a.amb).lerp(b.amb, f); U.uGlow.value = L(a.glow, b.glow); U.uStar.value = L(a.star, b.star); U.uFogD.value = L(a.fog, b.fog);
    this.sun.color.copy(a.sc).lerp(b.sc, f); this.sun.intensity = L(a.si, b.si); this.hemi.color.copy(U.uAmb.value); this.hemi.groundColor.copy(U.uSkyB.value).lerp(U.uSkyH.value, .35).multiplyScalar(.75); this.hemi.intensity = L(a.ai, b.ai) * 1.5; this.exposure = L(a.exp, b.exp); this.scene.environmentIntensity = L(a.env, b.env);
    if (this.envT === undefined || Math.abs(this.envT - t) > .24 || (t % 1 === 0 && this.envT !== t)) this.env();
  }
  env() { this.envT = this.t; const old = this.rt; this.rt = this.pm.fromScene(this.envScene, 0, .1, 1000); this.scene.environment = this.rt.texture; old?.dispose(); }
  follow(p) { const s = this.sun, d = 24, c = s.shadow.camera; if (c.right !== d) { c.left = -d; c.right = d; c.top = d; c.bottom = -d; c.updateProjectionMatrix(); } const q = 48 / 2048 * 8, x = Math.round(p.x / q) * q, z = Math.round(p.z / q) * q, y = Math.round(p.y / q) * q; s.target.position.set(x, y, z); s.position.copy(s.target.position).addScaledVector(U.uSunDir.value, 60); s.target.updateMatrixWorld(); this.dome.position.copy(p); this.sea.position.x = 0; }
}
