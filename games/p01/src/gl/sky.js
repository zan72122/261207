// 空のかわりの海：見上げる水面、光の柱、泡の膜、ただよう粒
import * as THREE from 'three';
import { G, COMMON, shared } from './shared.js';
export function skyDome() {
  const m = new THREE.ShaderMaterial({ uniforms: shared(), side: THREE.BackSide, depthWrite: false, vertexShader: COMMON + `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*200.,1.);gl_Position=p.xyww;}`, fragmentShader: COMMON + `varying vec3 d;void main(){vec3 D=normalize(d);vec3 c=seaBase(D.y);
    // 遠くの海底の山なみ
    float az=atan(D.x,-D.z);float h=.018+.050*noise(vec2(az*3.+9.,1.))+.022*noise(vec2(az*9.,4.));float h2=.045+.075*noise(vec2(az*2.2+3.,7.))+.02*noise(vec2(az*12.,2.));c=mix(c,seaBase(-.02)*.92,smoothstep(.012,-.012,D.y-h2)*.35);c=mix(c,seaBase(-.10)*.95,smoothstep(.008,-.008,D.y-h)*.55);
    if(D.y>.05){ // 水面：遠近のついた波の網と、太陽のにじみ
      vec2 p=D.xz/(D.y+.08)*1.15;float a=causAt(p*.16+uTime*.008),b=causAt(p.yx*.075-uTime*.005);float k=smoothstep(.10,.75,D.y);c+=vec3(.75,1.,.92)*(a*a*.55+b*.25)*k*.62;
      float s=sat(dot(D,uSunDir));vec2 q=(D.xz/D.y-uSunDir.xz/uSunDir.y);float dd=length(q);c+=vec3(1.,.96,.80)*(1.6*exp(-dd*dd*7.)*(.55+1.2*a)+.40*exp(-dd*1.9));
      float an=atan(q.y,q.x);float ray=noise(vec2(an*7.,uTime*.10))*noise(vec2(an*19.+4.,-uTime*.13));c+=vec3(.62,.95,.90)*ray*exp(-dd*.85)*.75*smoothstep(.05,.35,D.y);}
    gl_FragColor=vec4(c,1.);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}
export function bubble() { // 神殿を包む大きな泡の内側
  const m = new THREE.ShaderMaterial({ uniforms: shared(), side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: COMMON + `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: COMMON + `varying vec3 vW;void main(){vec3 n=normalize(uDome.xyz-vW),V=normalize(cameraPosition-vW);float nv=sat(dot(n,V));vec2 p=vW.xz*.045+vW.y*.03;float f=noise(p*2.+uTime*.05)+.5*noise(p*5.-uTime*.04);float th=f*1.5+nv*2.2+vW.y*.02;vec3 ir=.5+.5*cos(6.2831*(th+vec3(0.,.33,.62)));float band=smoothstep(.55,.95,noise(vec2(vW.y*.10+f*1.2,uTime*.03)));
    vec3 c=ir*(.018+.10*pow(1.-nv,2.))*(.5+band)*vec3(.9,1.,1.);vec3 R=reflect(-V,n);c+=vec3(1.,.97,.86)*pow(sat(dot(R,uSunDir)),60.)*.5;gl_FragColor=vec4(c*smoothstep(-14.,6.,vW.y),1.);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), m); s.position.set(0, -6, -42); s.scale.setScalar(78); s.frustumCulled = false; s.renderOrder = 1; return s;
}
export function godRays(list, uScene) { // 光の柱：太陽の向きに立つ、やわらかい帯
  const n = list.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', new THREE.InstancedBufferAttribute(Float32Array.from(list.flat()), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ uniforms: shared({ ...uScene, uK: { value: 1 } }), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: COMMON + `attribute vec4 a;varying vec2 q;varying float vz,sd;void main(){q=position.xy;sd=a.x*3.1+a.z;vec3 b=a.xyz;vec3 c=b+uSunDir*position.y*30.;vec3 s=normalize(cross(uSunDir,cameraPosition-c));c+=s*position.x*a.w*(1.-.25*position.y);vec4 v=viewMatrix*vec4(c,1.);vz=-v.z;gl_Position=projectionMatrix*v;}`, fragmentShader: COMMON + `uniform sampler2D tDepth;uniform vec2 uRes,uNF;uniform float uK;varying vec2 q;varying float vz,sd;void main(){float z=texture2D(tDepth,gl_FragCoord.xy/uRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float s=smoothstep(0.,2.5,zv-vz)*smoothstep(1.,6.,vz);float e=pow(1.-q.x*q.x,1.5)*smoothstep(0.,.12,q.y)*smoothstep(1.,.35,q.y);float st=.35+.9*noise(vec2(q.x*4.+sd,uTime*.16+sd))*noise(vec2(q.x*9.-sd,uTime*.23));float w=.6+.4*sin(uTime*.35+sd*2.);gl_FragColor=vec4(vec3(.60,.86,.78)*e*s*st*w*uK*.115,1.);}` });
  const k = new THREE.Mesh(g, m); k.frustumCulled = false; k.renderOrder = 30; return k;
}
export function motes(n = 260) { // 光の中をただよう細かな粒と小さな泡
  const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ uniforms: shared({ uPx: { value: 1 } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: COMMON + `uniform float uPx;varying float k;void main(){vec3 B=vec3(22.,9.,22.);vec3 p=position*B+vec3(sin(uTime*.11+position.y*9.),uTime*.07*(.4+position.x),cos(uTime*.09+position.x*7.))*.8;vec3 o=cameraPosition-B*.5;p=mod(p-o,B)+o;vec4 v=viewMatrix*vec4(p,1.);k=(.4+.6*sin(uTime*(.5+position.z)+position.x*40.))*smoothstep(12.,7.,-v.z)*smoothstep(.6,1.6,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=uPx*(.012+.016*position.z)/max(-v.z,.1)*900.;}`, fragmentShader: `precision highp float;varying float k;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vec3(.65,.95,.88)*pow(1.-r,2.)*max(k,0.)*.38,1.);}` });
  const s = new THREE.Points(g, m); s.frustumCulled = false; s.renderOrder = 31; return s;
}
