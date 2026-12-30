import * as THREE from 'three';
import { U, shader, lerp, clamp } from '../engine/common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// 四つの刻。仕事の進みで 0(朝)→1(昼)→2(夕)→3(夜) と動く
const T = [
  { sun: V(.70, .50, .50), sc: V(3.9, 2.95, 1.95), sky: V(.50, .62, .82), gnd: V(.34, .32, .24), fog: V(.70, .79, .82), fs: V(1.22, 1.02, .72), fk: [.0026, .0070, 5], top: V(.23, .43, .74), hor: V(.86, .86, .80), exp: .78, gr: 1.08, star: 0, disc: 1 },
  { sun: V(.30, .84, .45), sc: V(4.1, 3.75, 3.1), sky: V(.48, .62, .86), gnd: V(.37, .35, .26), fog: V(.66, .77, .88), fs: V(.95, .95, .90), fk: [.0018, .0012, 6], top: V(.13, .34, .72), hor: V(.70, .82, .93), exp: .74, gr: 1.10, star: 0, disc: 1 },
  { sun: V(-.42, .30, .86), sc: V(4.4, 2.25, .92), sky: V(.46, .44, .62), gnd: V(.38, .27, .19), fog: V(.86, .62, .48), fs: V(1.55, .92, .46), fk: [.0024, .0026, 6], top: V(.24, .31, .58), hor: V(1.18, .70, .38), exp: .80, gr: 1.08, star: 0, disc: 1 },
  { sun: V(.46, .62, .62), sc: V(.36, .48, .78), sky: V(.115, .165, .32), gnd: V(.060, .072, .105), fog: V(.075, .115, .205), fs: V(.16, .24, .38), fk: [.0030, .0030, 7], top: V(.018, .040, .115), hor: V(.095, .150, .270), exp: 1.45, gr: 1.05, star: 1, disc: .6 },
];
for (const t of T) t.sun.normalize();
export class Day {
  constructor(scene) {
    this.t = 0; this.target = 0; this.u = { top: { value: V(0, 0, 0) }, hor: { value: V(0, 0, 0) }, star: { value: 0 }, disc: { value: 1 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), shader({ side: THREE.BackSide, depthWrite: false, uniforms: this.u,
      vs: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fs: `varying vec3 d; uniform vec3 top,hor; uniform float star,disc;
      float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(hor,top,pow(sat(y*1.35),.52)); float s=dot(v,uSunDir);
        c=mix(c,uFogSun,pow(sat(s*.5+.5),14.)*.75*exp(-y*2.2)); 
        vec2 q=v.xz/(v.y+.16); float n=texture(uNoise,q*.055+uTime*.0011).b, m=texture(uNoise,q*.17-uTime*.0017).b; float cl=smoothstep(.50,.80,n*.72+m*.34)*smoothstep(.02,.22,v.y);
        float lt=texture(uNoise,q*.055+uSunDir.xz*.03+uTime*.0011).b; vec3 cc=mix(uSkyCol*.95,uSunCol*.36+uSkyCol*.55,sat(.55+(n-lt)*3.2)); if(uNight>.5) cc*=.8; c=mix(c,cc,cl*.85);
        if(star>.01){ vec3 g=floor(v*150.); float r=h3(g); float tw=.6+.4*sin(uTime*2.+r*90.); c+=star*step(.9972,r)*tw*(1.-cl)*smoothstep(.0,.25,v.y)*vec3(.75,.85,1.)*1.1*smoothstep(.55,.0,length(fract(v*150.)-.5)); 
          float mr=.043; vec3 mu=normalize(cross(uSunDir,vec3(0,1,0))), mv=cross(mu,uSunDir); vec2 mp=vec2(dot(v,mu),dot(v,mv))/mr; float ml=length(mp); float mm=smoothstep(1.,.95,ml)*step(0.,s); float cr=texture(uNoise,mp*.11+.3).r; c=mix(c,vec3(1.05,1.0,.82)*(.72+.42*cr),mm*star); c+=star*vec3(.30,.36,.42)*pow(sat(s),180.)*.8+star*vec3(.10,.14,.2)*pow(sat(s),18.); }
        else { c+=uSunCol*disc*(smoothstep(.99955,.9998,s)*3.+pow(sat(s),900.)*.6+pow(sat(s),60.)*.045); }
        gl_FragColor=vec4(finish(c),1.); }` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = 5; this.dome.material.depthFunc = THREE.LessEqualDepth; scene.add(this.dome); this.apply();
  }
  set(t) { this.t = this.target = t; this.apply(); }
  go(t) { this.target = t; }
  update(dt) { if (Math.abs(this.t - this.target) < 1e-4) return false; const d = this.target - this.t; this.t += Math.sign(d) * Math.min(Math.abs(d), dt * (d < 0 || Math.abs(d) > 1.5 ? .5 : .085)); this.apply(); return true; }
  apply() {
    const i = clamp(Math.floor(this.t), 0, 2), f = clamp(this.t - i), a = T[i], b = T[i + 1], s = f * f * (3 - 2 * f), L = (o, k) => o.lerpVectors(a[k], b[k], s);
    // 夕→夜は、日が沈みきってから月に入れかえる
    if (i === 2) { if (f < .5) { U.uSunDir.value.copy(a.sun).lerp(V(-.5, .045, .87), f * 2).normalize(); U.uSunCol.value.copy(a.sc).multiplyScalar(1 - f * 1.96).add(V(.02, .02, .03)); } else { U.uSunDir.value.copy(b.sun); U.uSunCol.value.copy(b.sc).multiplyScalar(f * 2 - 1); } } else { L(U.uSunDir.value, 'sun').normalize(); L(U.uSunCol.value, 'sc'); }
    L(U.uSkyCol.value, 'sky'); L(U.uGndCol.value, 'gnd'); L(U.uFogCol.value, 'fog'); L(U.uFogSun.value, 'fs'); U.uFogK.value.set(lerp(a.fk[0], b.fk[0], s), lerp(a.fk[1], b.fk[1], s), lerp(a.fk[2], b.fk[2], s), 0);
    L(this.u.top.value, 'top'); L(this.u.hor.value, 'hor'); U.uExposure.value = lerp(a.exp, b.exp, s); U.uGrade.value.x = lerp(a.gr, b.gr, s); this.u.star.value = lerp(a.star, b.star, clamp(s * 2 - 1)); this.u.disc.value = lerp(a.disc, b.disc, s); U.uNight.value = i === 2 ? s : 0;
  }
}
// 影の焼き置き：動かない物だけを、姫のまわり±30mぶん深度に描く。姫が進むか日が動いたときだけ描き直す
export class ShadowMap {
  constructor(renderer, size = 2048, ext = 30) {
    this.r = renderer; this.ext = ext; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true; this.cam = new THREE.OrthographicCamera(-ext, ext, ext, -ext, 1, 170); this.at = V(1e9, 0, 0); this.dir = V(0, 1, 0); this.count = 0; this.dirty = true;
    const d = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: d, depthBuffer: true, generateMipmaps: false }); U.uShadowMap.value = d; U.uShadowSoft.value = 2.1 / size;
    this.bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  }
  need(p) { return this.dirty || Math.hypot(p.x - this.at.x, p.z - this.at.z) > 5 || this.dir.dot(U.uSunDir.value) < .99985; }
  render(p, before) {
    const s = U.uSunDir.value; this.dirty = false; this.at.copy(p); this.dir.copy(s); this.count++; before && before(p, this.ext);
    this.cam.position.copy(p).addScaledVector(s, 80); this.cam.up.set(0, 1, 0); this.cam.lookAt(p); this.cam.updateMatrixWorld(); this.cam.updateProjectionMatrix(); U.uShadowMat.value.copy(this.bias).multiply(this.cam.projectionMatrix).multiply(this.cam.matrixWorldInverse);
    const r = this.r, old = r.getRenderTarget(), ac = r.autoClear; const hold = U.uShadowMap.value; U.uShadowMap.value = null; r.autoClear = true; r.setRenderTarget(this.rt); r.clear(true, true, false); r.render(this.scene, this.cam); r.setRenderTarget(old); r.autoClear = ac; U.uShadowMap.value = hold;
  }
}
