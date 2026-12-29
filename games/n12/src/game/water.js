// the sea: shared wave function, a real ripple simulation around the ship, a paint layer (foam + light), planar reflection
import * as THREE from 'three';
import { G, COMMON, STARS, WAVES, SD, MAP, NL, NR, NS as NSEE } from './mats.js';
import { ISLES, outline } from './shared.js';
import { sin, cos, atan2, hypot, max, min, exp, abs, PI, clamp } from './util.js';
const N = 512, M = 768, NS = 10, VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';
export class Water {
  constructor(r) {
    this.r = r; const o = { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }, mk = n => new THREE.WebGLRenderTarget(n, n, o);
    this.sim = [mk(N), mk(N)]; this.pnt = [mk(M), mk(M)]; this.qs = []; this.qp = []; this.acc = 0;
    const st = () => Array.from({ length: NS }, () => new THREE.Vector4(0, 0, 1, 0)), cl = () => Array.from({ length: NS }, () => new THREE.Vector4());
    this.mS = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, s: { value: st() }, n: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform vec4 s[${NS}]; uniform int n; void main(){float e=1./${N}.; vec4 c=texture2D(t,vUv); float l=texture2D(t,vUv+vec2(e,0.)).r+texture2D(t,vUv-vec2(e,0.)).r+texture2D(t,vUv+vec2(0.,e)).r+texture2D(t,vUv-vec2(0.,e)).r; float h=c.r+(c.r-c.g)*.990+.20*(l-4.*c.r); h*=.9955; for(int i=0;i<${NS};i++){if(i>=n)break; vec2 d=fract(vUv-s[i].xy+.5)-.5; h+=s[i].w*exp(-dot(d,d)/(s[i].z*s[i].z));} gl_FragColor=vec4(clamp(h,-.42,.42),c.r,0.,1.);}` });
    this.mP = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, s: { value: st() }, c: { value: cl() }, n: { value: 0 }, dk: { value: new THREE.Vector2(.99, .99) } }, vertexShader: VS, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform vec4 s[${NS}],c[${NS}]; uniform int n; uniform vec2 dk; void main(){float e=1.2/${M}.; vec4 a=texture2D(t,vUv); vec4 b=(texture2D(t,vUv+vec2(e,0.))+texture2D(t,vUv-vec2(e,0.))+texture2D(t,vUv+vec2(0.,e))+texture2D(t,vUv-vec2(0.,e)))*.25; a=mix(a,b,vec4(.10,.10,.10,.06)); a*=vec4(dk.xxx,dk.y); a=max(a-vec4(.0002,.0002,.0002,.0008),0.); for(int i=0;i<${NS};i++){if(i>=n)break; vec2 d=fract(vUv-s[i].xy+.5)-.5; float r=length(d)/s[i].z; float k=s[i].w>0.?exp(-pow((r-1.)/s[i].w,2.)):exp(-r*r); a=max(a,c[i]*k);} gl_FragColor=min(a,vec4(3.,3.,3.,1.2));}` });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q); this.cm = new THREE.Camera();
    for (const t of [...this.sim, ...this.pnt]) { r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); } r.setRenderTarget(null);
    this.mkShore(); this.refl = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true, samples: 0, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.rc = new THREE.PerspectiveCamera(); this.rc.layers.set(1); this.rm = new THREE.Matrix4(); this.mesh = this.mkMesh();
  }
  mkShore() { const W = 240, H = 440, D = new Uint16Array(W * H), f = THREE.DataUtils.toHalfFloat; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = MAP.x0 + (i + .5) / W * MAP.w, z = MAP.z0 + (j + .5) / H * MAP.d; D[j * W + i] = f(clamp(this.sd(x, z), -4, 14)); } const t = new THREE.DataTexture(D, W, H, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; G.tShore.value = t; }
  sd(x, z) { let d = 14; for (const I of ISLES) { const a = x - I.x, b = z - I.z, c = cos(I.ry), s = sin(I.ry), lx = a * c - b * s, lz = a * s + b * c, r = hypot(lx, lz); if (r > I.R + 18) continue; d = min(d, r - outline(I, atan2(lx, lz))); } return d; }
  height(x, z, t) { const q = G.uScroll.value, X = x + q.x, Z = z + q.y; let h = 0; for (const [a, b, k, A, w] of WAVES) h += A * sin((X * a + Z * b) * k + t * w); return h * G.uSea.value * (1 - .95 * this.calm(x, z)); }
  calm(x, z) { const c = G.uCalm.value, R = c.z, u = clamp((R * 1.22 + 1.4 - hypot(x - c.x, z - c.y)) / (R * .36 + 1.4)); return c.w * u * u * (3 - 2 * u); }
  ripple(x, z, rad, k) { if (this.qs.length < 60) this.qs.push([x + G.uScroll.value.x, z + G.uScroll.value.y, rad, k]); }
  paint(x, z, rad, r, g, b, foam = 0, ring = 0) { if (this.qp.length < 80) this.qp.push([x + G.uScroll.value.x, z + G.uScroll.value.y, rad, ring, r, g, b, foam]); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.sc, this.cm); }
  tick(dt) { // fixed 60 Hz steps, at most 2 per frame
    if (this.dry) { this.qs.length = 0; this.qp.length = 0; return; }
    this.acc = min(this.acc + dt * 60, 2.01); const w = v => ((v / SD) % 1 + 1) % 1; let first = true;
    while (this.acc >= 1) { this.acc -= 1; const u = this.mS.uniforms, n = min(NS, this.qs.length); for (let i = 0; i < n; i++) { const [x, z, r, k] = this.qs[i]; u.s.value[i].set(w(x), w(z), r / SD, k); } this.qs.splice(0, n); u.n.value = n; u.t.value = this.sim[0].texture; this.pass(this.mS, this.sim[1]); this.sim.reverse(); }
    { const u = this.mP.uniforms, n = min(NS, this.qp.length); for (let i = 0; i < n; i++) { const [x, z, r, ring, a, b, c, f] = this.qp[i]; u.s.value[i].set(w(x), w(z), r / SD, ring); u.c.value[i].set(a, b, c, f); } this.qp.splice(0, n); u.n.value = n; u.t.value = this.pnt[0].texture; u.dk.value.set(exp(-dt * .75), exp(-dt * .62)); this.pass(this.mP, this.pnt[1]); this.pnt.reverse(); }
    const s = this.mesh.material.uniforms; s.tSim.value = this.sim[0].texture; s.tPnt.value = this.pnt[0].texture;
  }
  size(w, h) { this.refl.setSize(max(2, w >> 1), max(2, h >> 1)); }
  mkMesh() { // polar sheet around the camera focus
    const R = 150, S = 168, P = [], I = []; for (let i = 0; i <= R; i++) { const r = i === 0 ? 0 : .25 * Math.pow(1.0485, i) + i * .065; for (let j = 0; j < S; j++) { const a = j / S * PI * 2; P.push(r * sin(a), 0, r * cos(a)); } } for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; I.push(a, a + S, b, b, a + S, b + S); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { ...G, tSim: { value: null }, tPnt: { value: null }, tRefl: { value: this.refl.texture }, uRM: { value: this.rm }, uShip: { value: new THREE.Vector4(0, 0, 1, 0) }, uTop: { value: 0 } },
      vertexShader: COMMON + /* glsl */`varying vec3 vP; uniform sampler2D tSim; void main(){vec2 p=(modelMatrix*vec4(position,1.)).xz,q=p+uScroll; float s=shore(p); float y=waveH(q)*(.35+.65*smoothstep(.0,5.,s))*(1.-.95*calm(p)); y+=texture2D(tSim,q/${SD.toFixed(1)}).r*.8*smoothstep(24.,14.,length(position.xz)); vP=vec3(p.x,y,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader: COMMON + STARS + /* glsl */`varying vec3 vP; uniform sampler2D tSim,tPnt,tRefl; uniform mat4 uRM; uniform vec4 uShip; uniform float uTop; uniform vec4 uSee[${NSEE}]; uniform vec4 uRing[${NR}]; uniform vec3 uRingC[${NR}];
float lace(vec2 p,float w){vec2 q=p+.10*vec2(sin(p.y*3.1+uTime*.5),cos(p.x*2.7-uTime*.4));float m=texture2D(tN,q*.05).b,a=texture2D(tC,q*.25).g,b=texture2D(tC,q.yx*.57+.31).g;w*=.35+1.1*m;return clamp((1.-smoothstep(w*.3,w,a))*(.55+.6*m)+.6*(1.-smoothstep(w*.2,w*.75,b)),0.,1.);}
void main(){vec2 p=vP.xz,q=p+uScroll; 
 {vec2 d=p-uShip.xy; float lx=d.x*uShip.z-d.y*uShip.w, lz=d.x*uShip.w+d.y*uShip.z; float t=(lz+3.25)/6.; if(t>.02&&t<.99){float B=t<.46?1.40*pow(t/.46,.56):1.40-.34*pow((t-.46)/.54,2.2), w=abs(lx)/(B*.95); if(w<1.){float S=.74+.66*pow(max(1.-t/.5,0.),2.)+.26*pow(max((t-.55)/.45,0.),2.),K=-.60+.98*pow(max(1.-t/.34,0.),2.4)+.34*pow(max((t-.62)/.38,0.),2.),sn=pow(w,1.39),h=1.-pow(max(1.-sn*sn,0.),.575); if(vP.y>K+(S-K)*h+uTop+.05)discard;}}}
 float s=shore(p); vec3 V=cameraPosition-vP; float dist=length(V); V/=dist; float near=smoothstep(26.,14.,length(p-uShip.xy));
 vec4 a=texture2D(tN,q*.055+vec2(uTime*.012,uTime*.019)),b=texture2D(tN,q*.123+vec2(-uTime*.021,uTime*.029)),c=texture2D(tN,q*.021-vec2(uTime*.003,-uTime*.006));
 float e=${(SD / N).toFixed(5)}; vec2 su=q/${SD.toFixed(1)}; float se=1./${N}.; float sh=texture2D(tSim,su).r; vec2 sg=vec2(texture2D(tSim,su+vec2(se,0.)).r-texture2D(tSim,su-vec2(se,0.)).r,texture2D(tSim,su+vec2(0.,se)).r-texture2D(tSim,su-vec2(0.,se)).r)/(2.*e)*near;
 float cm=calm(p),ru=1.-.96*cm; vec2 n=(waveG(q)*.9+((a.rg-.5)*.36+(b.rg-.5)*.30)*mix(1.,.45,smoothstep(20.,90.,dist)))*ru+sg*mix(.85,.55,cm); vec3 rl=vec3(0.); for(int i=0;i<${NR};i++){float rk=uRing[i].w; if(rk<=0.)continue; vec2 d=p-uRing[i].xy; float L=length(d)+.001,q1=(L-uRing[i].z)/(.17+.018*uRing[i].z),e1=exp(-q1*q1)*rk,q2=(L-uRing[i].z+.75)/(.2+.02*uRing[i].z),e2=exp(-q2*q2)*rk*.45; n-=d/L*(q1*e1+q2*e2)*.30; rl+=uRingC[i]*(e1+e2*.6);} vec3 N=normalize(vec3(-n.x,1.,-n.y));
 float dep=max(s,0.)*.42; float dd=dep/max(V.y,.30);
 vec3 shal=vec3(.30,.86,.76),mid=vec3(.045,.50,.66),dp=vec3(.012,.205,.44); vec3 body=mix(mix(shal,mid,smoothstep(.05,1.5,dd)),dp,smoothstep(1.2,7.,dd));
 float hgt=waveH(q)*ru; body*=.90+.55*hgt+.16*c.b+.5*sh; body+=vec3(.05,.30,.28)*smoothstep(.02,.25,hgt+.3*sh)*pow(max(dot(-V,uSunW)*.5+.5,0.),2.)*.6;
 float nv=max(dot(N,V),0.); float fr=.02+.98*pow(1.-nv,5.); vec3 R=reflect(-V,N); R.y=abs(R.y)+.015; R=normalize(R); vec3 sk=min(skyCol(R),vec3(1.25)); if(cm*uStar>.01)sk+=stars(R)*cm*1.1;
 vec4 rp=uRM*vec4(p.x,0.,p.y,1.); vec2 ruv=rp.xy/rp.w+n*vec2(.10,.20)*clamp(6./dist,.12,.7); vec4 rf=texture2D(tRefl,ruv); if(rp.w>0.) sk=sk*(1.-rf.a)+min(rf.rgb,vec3(1.1))*mix(vec3(1.),vec3(.66,.76,.90),rf.a); float frO=max(fr,rf.a*(.16+.14*uNight)*smoothstep(.95,.35,V.y)); frO=max(frO,cm*mix(rf.a*.34,.86,uNight)*smoothstep(1.,.45,V.y));
 vec3 pul; float lt=lightField(vec3(p.x,0.,p.y),pul); lt*=1.-.6*cm*uNight; vec3 col=grade(body,lt); col=mix(col,sk,clamp(frO,0.,.92));
 // sun / moon glitter
 float sg2=pow(max(dot(R,uSunG),0.),420.)*2.2+pow(max(dot(R,uSunG),0.),60.)*.10; col+=uSunGC*sg2*(1.2+1.2*uNight); col+=pow(max(dot(R,uSunW),0.),700.)*lt*(1.-uNight)*4.;
 // lamps draw shimmering roads on the water
 for(int i=0;i<${NL};i++){float r=uLamp[i].w; if(r<=0.)continue; vec2 cl=uLamp[i].xz-cameraPosition.xz, cp=p-cameraPosition.xz; float L=length(cl); cl/=L; float al=dot(cp,cl), la=abs(cp.x*cl.y-cp.y*cl.x)+n.x*1.6; float w=.35+.05*max(L-al,0.)+r*.05; float k=exp(-la*la/(w*w))*smoothstep(1.,4.,al)*smoothstep(L+r*.3,L-r*.2,al)*exp(-max(L-al,0.)/(10.+uLamp[i].y*5.)); k*=.35+1.3*pow(a.b*.5+b.b*.5+n.y*1.3,2.)*2.; col+=uLampC[i]*k*mix(.85,.40,cm)*uNight;}
 col+=pul*(.05+.15*a.b)*uNight*(1.-.94*cm)+rl*mix(.10,.62,uNight);
 // paint: foam + light left by the ship, the dolphins and the child's finger
 vec4 pt=texture2D(tPnt,su+n*.004)*near; float shim=.55+.9*pow(texture2D(tN,q*.19+vec2(uTime*.05,-uTime*.07)).b,2.); 
 float sparkle=step(.985,hash21(floor(q*13.)))*smoothstep(.5,.1,length(fract(q*13.)-.5))*pow(.5+.5*sin(uTime*4.+hash21(floor(q*13.)+3.)*60.),4.); float gk=max(pt.r,max(pt.g,pt.b));
 col+=pt.rgb*(shim*(.30+.55*uNight)+sparkle*(2.+3.*uNight))+pt.rgb*pt.rgb*.15*uNight;
 float e1=texture2D(tC,q*.21+.03*n).g*.62+texture2D(tC,q.yx*.47+.31).g*.30+(a.b-.5)*.22; float brk=smoothstep(.30,.62,b.b*.6+a.b*.4); pt.a*=1.-.72*cm*uNight; float foam=smoothstep(.0,.17,pt.a*.66-e1)*smoothstep(.06,.34,pt.a)*mix(brk,1.,smoothstep(.25,.7,pt.a));
 // shoreline
 float br=.5+.5*sin(uTime*.7+q.x*.25+q.y*.2); float sn=.35*(a.b-.5)+.25*(b.b-.5); foam+=smoothstep(.22+.12*br,.05,s+sn*.6)*.95+smoothstep(1.7,.1,s+sn)*lace(q*1.1,.22)*.6*(.4+.6*br); float ln=s+sn-1.25-.35*br; foam+=smoothstep(.13,.0,abs(ln))*(.35+.5*a.b)*.75;
 // a little lace on the crests far from land
 foam+=smoothstep(.17,.30,hgt/max(uSea,.3)+.05*(c.b-.5))*lace(q*.8,mix(.09,.17,uNight))*(.35+.55*uNight)*smoothstep(3.,8.,s)*ru*(1.-smoothstep(25.,60.,dist)); foam=clamp(foam,0.,1.);
 vec3 fc=mix(uTwi*1.35+vec3(.05,.05,.09)+pul*.6*uNight,vec3(1.,.985,.97),lt); fc+=pt.rgb*.7; col=mix(col,fc*(.88+.16*b.b),foam*.95);
 float see=0.; for(int i=0;i<${NSEE};i++){if(uSee[i].w<=0.)continue; vec2 d=p-V.xz/max(V.y,.2)*.32-uSee[i].xy; see=max(see,uSee[i].w*exp(-dot(d,d)/(uSee[i].z*uSee[i].z)));} see*=smoothstep(4.0,6.5,s); float alpha=clamp(.12+smoothstep(.0,.95,dd)*.86*(1.-.86*see)+foam+min(fr*.9,.6),0.,1.); alpha*=smoothstep(-.12,.06,s);
 float L=dist; float f=1.-exp(-max(L-14.,0.)*uFog*1.15); col=mix(col,skyCol(normalize(vec3(-V.x,.012,-V.z))),f); gl_FragColor=vec4(col,alpha);}` })); m.frustumCulled = false; m.renderOrder = 2; return m;
  }
  reflect(scene, cam) { // mirror the camera at y=0, clip below the surface (oblique near plane)
    const c = this.rc, r = this.r, p = cam.position; c.fov = cam.fov; c.aspect = cam.aspect; c.near = cam.near; c.far = cam.far; const e = cam.matrixWorld.elements, f = _f.set(-e[8], -e[9], -e[10]), u = _u.set(e[4], e[5], e[6]); c.position.set(p.x, -p.y, p.z); c.up.set(-u.x, u.y, -u.z).multiplyScalar(1); c.up.set(u.x, -u.y, u.z).negate(); c.lookAt(p.x + f.x, -p.y - f.y, p.z + f.z); c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix);
    this.rm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    _pl.set(_f.set(0, 1, 0), .06).applyMatrix4(c.matrixWorldInverse); _c.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant); const M = c.projectionMatrix.elements; _q.set((Math.sign(_c.x) + M[8]) / M[0], (Math.sign(_c.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); _c.multiplyScalar(2 / _c.dot(_q)); M[2] = _c.x; M[6] = _c.y; M[10] = _c.z + 1; M[14] = _c.w;
    const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.refl); r.setClearColor(0, 0); r.clear(); r.render(scene, c); r.shadowMap.autoUpdate = au; r.setRenderTarget(null);
  }
}
const _f = new THREE.Vector3, _u = new THREE.Vector3, _pl = new THREE.Plane, _c = new THREE.Vector4, _q = new THREE.Vector4;
