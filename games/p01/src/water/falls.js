// 空中の水：弾道の粒子。位置は式で決まるので CPU は粒を1つも動かさない。
// 粒は「厚み・向き・泡」を半分の解像度の絵に足しこみ、composite で一つづきの水に見せる。
import * as THREE from 'three';
import { G, COMMON, shared, defs } from '../gl/shared.js';
const g9 = 9.8, H = (n, s) => { const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const MOTION = /* glsl */`
uniform vec3 uP,uV,uWd;uniform float uRing,uRadial,uFlow,uLand,uT0,uT1,uPer,uSpread,uPinch,uRand;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)*2.-1.;}
// 出口での位置と速さ。u=口の幅の中の位置, b=生まれた時刻。近い粒どうしは似た揺らぎを持ち、水の束になる
void emit(float id,float b,out vec3 p,out vec3 v,out float u){
  u=h1(id*1.37+floor(b*7.)*.13)*2.-1.; float rnd=h1(id*3.1),rn2=h1(id*7.7);
  p=uP+uWd*u*mix(.55,1.,uFlow); v=uV; float s=vn(vec2(u*4.+7.,b*2.6)),s2=vn(vec2(u*9.+31.,b*5.3));
  if(uRing>0.){float a=u*3.14159;p=uP+vec3(cos(a),0.,sin(a))*uRing;v=vec3(cos(a),0.,sin(a))*uRadial*(1.+.25*s)+vec3(0.,uV.y,0.);}
  else if(uRadial>0.){float a=u*3.14159*3.+s*1.2;v=uV*(1.+.07*s)+vec3(cos(a),0.,sin(a))*uRadial*(.75+.35*s2);}
  else{vec3 side=normalize(uWd+1e-5);v*=1.+.085*s+.03*(rnd-.5);v+=side*(s2*.16+(rn2-.5)*.10)*uSpread+vec3(0.,.10*s*uSpread,0.);}
  v*=mix(1.,.22+.78*h1(id*11.3+floor(b*3.)),uRand); p.y+=(rnd-.5)*.05*(1.-uRand);
}
// 落ちるあいだに、水の束は少しずつ細くまとまる（表面張力）
vec3 pinch(float u,float f){return -uWd*u*uPinch*smoothstep(0.,1.,f);}
// 水の膜の出口：粒と同じ式から、粒ごとのばらつきだけを除いたもの。u=口の幅, b=生まれた時刻
void src(float u,float b,out vec3 p,out vec3 v){
  p=uP+uWd*u*mix(.55,1.,uFlow); v=uV; float a=u*3.14159; vec2 q=vec2(cos(a),sin(a)); float s=vn(vec2(u*4.+7.,b*2.6)),s2=vn(vec2(u*9.+31.,b*5.3)); if(uRing+uRadial>0.){s=vn(q*1.3+vec2(b*2.6,7.));s2=vn(q*2.6+vec2(31.,b*4.));}
  if(uRing>0.){p=uP+vec3(q.x,0.,q.y)*uRing;v=vec3(q.x,0.,q.y)*uRadial*(1.+.25*s)+vec3(0.,uV.y,0.);}
  else if(uRadial>0.)v=uV*(1.+.05*s)+vec3(q.x,0.,q.y)*uRadial*(.80+.25*s2);
  else{v*=1.+.085*s;v+=normalize(uWd+1e-5)*s2*.12*uSpread+vec3(0.,.10*s*uSpread,0.);}
}
float landT(float py,float vy){float d=max(py-uLand,.02);return (vy+sqrt(vy*vy+2.*9.8*d))/9.8;}
`;
export class Falls {
  constructor(scene, trans) { this.list = []; this.scene = scene; this.trans = trans; this.uDepth = { value: null }; this.uRes = { value: new THREE.Vector2() }; this.uNF = { value: new THREE.Vector2() }; }
  // name, 定義, n=粒の数, size=粒の太さ, per=寿命の上限
  add(name, d, o) {
    const n = o.n, q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('id', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)); q.instanceCount = n;
    const u = { uP: { value: new THREE.Vector3(...d.p) }, uV: { value: new THREE.Vector3(...d.v) }, uWd: { value: new THREE.Vector3(...(d.w ?? [0, 0, 0])) }, uRing: { value: d.ring ?? 0 }, uRadial: { value: d.radial ?? 0 }, uFlow: { value: 0 }, uLand: { value: 0 }, uT0: { value: 1e9 }, uT1: { value: 1e9 }, uPer: { value: o.per ?? 1.6 }, uSpread: { value: o.spread ?? 1 }, uPinch: { value: o.pinch ?? 0 }, uRand: { value: o.rand ?? 0 }, uHole: { value: o.hole ?? .62 }, uFoot: { value: o.foot ?? 0 }, uN: { value: n }, uSize: { value: o.size }, uLight: { value: o.light ?? 1 }, uBreak: { value: o.brk ?? .5 } };
    const mat = new THREE.ShaderMaterial({ uniforms: shared({ ...u, tDepth: this.uDepth, uHRes: this.uRes, uNF: this.uNF }), transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: COMMON + MOTION + /* glsl */`attribute float id;uniform float uN,uSize,uLight,uBreak;varying vec2 q;varying vec4 k;varying float vz;varying vec2 ax;
      void main(){ q=position.xy; float off=h1(id*5.13)*uPer; float cyc=floor((uTime-off)/uPer); float b=cyc*uPer+off, age=uTime-b; float sid=id+cyc*17.; vec3 p0,v0;float u; emit(sid,b,p0,v0,u);
        float T=landT(p0.y,v0.y); float on=step(uT0,b)*step(b,uT1)*step(h1(sid*.73+2.),uFlow*1.02);
        vec3 p,v; float rad,foam,wgt; float r=h1(sid*9.1);
        if(age<T){ p=p0+v0*age+pinch(u,age/T); p.y-=4.9*age*age; v=v0; v.y-=9.8*age; float f=clamp(age/uBreak,0.,1.); foam=mix(.06,.92,f*sqrt(f))*(.45+.55*r); rad=uSize*mix(mix(.75,1.15,r),mix(.16,.95,r*r*r),f); wgt=mix(1.,.62,f); }
        else { float s=age-T; float life=.30+.34*h1(sid*4.7); if(s>life||r>.62)on=0.; vec3 l=p0+v0*T+pinch(u,1.); l.y=uLand; float a=h1(sid*2.3)*6.2831; float up=(1.1+2.0*h1(sid*6.1))*min(1.,.45+.10*abs(v0.y-9.8*T)); vec3 sv=vec3(cos(a)*(.35+.9*r),up,sin(a)*(.35+.9*r)); p=l+sv*s; p.y-=4.9*s*s; v=sv; v.y-=9.8*s; foam=.95; rad=uSize*mix(.26,.08,s/life)*(.45+.75*h1(sid*8.)); wgt=.60*(1.-s/life); if(p.y<uLand-.02)on=0.; }
        vec4 c=viewMatrix*vec4(p,1.); vec3 vv=mat3(viewMatrix)*v; vec2 d=vv.xy; float l=length(d); d=l>1e-3?d/l:vec2(0.,1.); float st=rad*.95+l*.034; ax=d; c.xy+=(d*q.y*st+vec2(d.y,-d.x)*q.x*rad)*on; vz=-c.z; k=vec4(foam*uLight,wgt,on,h1(sid*3.7)*40.); gl_Position=on>0.?projectionMatrix*c:vec4(2.,2.,2.,1.); }`,
      fragmentShader: /* glsl */`precision highp float;uniform sampler2D tDepth;uniform vec2 uHRes,uNF;varying vec2 q;varying vec4 k;varying float vz;varying vec2 ax;
      void main(){float r=dot(q,q);if(r>1.)discard;float z=texture2D(tDepth,gl_FragCoord.xy/uHRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));if(zv<vz-.06)discard;float w=(1.-r);float a0=q.x*5.5+k.w,i0=floor(a0),f0=fract(a0);f0=f0*f0*(3.-2.*f0);float st=mix(fract(sin(i0*12.9898)*43758.5),fract(sin((i0+1.)*12.9898)*43758.5),f0);w*=smoothstep(.7,2.6,vz); /* 目の前の粒は消す */ w*=w*k.y*(.38+1.24*st*(.75+.25*sin(q.y*5.+k.w)));vec2 n=ax*q.y*.35+vec2(ax.y,-ax.x)*q.x;gl_FragColor=vec4(n*w,k.x*w,w);}` });
    const mesh = new THREE.Mesh(q, mat); mesh.frustumCulled = false; mesh.visible = false; this.scene.add(mesh); const e = { name, d, u, mesh, o, flow: 0, open: false, land: 0 }; if (o.sh) mesh.add(this.sheet(u, d, o.sh)); this.list.push(e); this[name] = e; return e;
  }
  // 水の膜：口の幅×落下時間の格子を、粒と同じ式で動かす。出口と着水の間を切れ目なくつなぐ
  sheet(u, d, o) {
    const nu = o.nu ?? 12, na = o.na ?? 36, V = [], I = []; for (let j = 0; j <= na; j++) for (let i = 0; i <= nu; i++) V.push(i / nu * 2 - 1, j / na, 0); for (let j = 0; j < na; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); const W = d.ring ? Math.PI * (d.ring + .1) : d.radial ? Math.PI * .45 : Math.hypot(...(d.w ?? [0, 0, 0])) + o.R;
    const mat = new THREE.ShaderMaterial({ uniforms: shared({ ...u, uR: { value: o.R }, uAcross: { value: W }, uK: { value: o.k ?? 1 }, uRound: { value: d.ring || d.radial ? 1 : 0 }, uBreak: { value: (o.brk ?? u.uBreak.value) * 1.5 }, tDepth: this.uDepth, uHRes: this.uRes, uNF: this.uNF }), transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: COMMON + MOTION + /* glsl */`uniform float uBreak,uR,uAcross,uRound;varying vec4 k;varying float vz,tube,lnd,hl;varying vec2 ax;
      void main(){ float u=position.x; vec3 p,v; src(u,uTime,p,v); float T=landT(p.y,v.y); float a1=min(T,uTime-uT0),a0=max(0.,uTime-uT1); if(a1<=a0){gl_Position=vec4(2.,2.,2.,1.);return;} float age=mix(a0,a1,position.y),b=uTime-age; src(u,b,p,v); p+=v*age+pinch(u,age/T); p.y-=4.9*age*age; p.y=max(p.y,uLand-.02); hl=p.y-uLand; v.y-=9.8*age; float f=clamp(age/uBreak,0.,1.);
        vec4 c=viewMatrix*vec4(p,1.); vec2 d=(mat3(viewMatrix)*v).xy; float l=length(d); d=l>1e-3?d/l:vec2(0.,-1.); ax=vec2(d.y,-d.x); float w=dot((mat3(viewMatrix)*uWd).xy,ax); float sg=w<0.?-1.:1.; if(uRound<.5)c.xy+=ax*sg*u*uR*mix(1.,1.8,f); else c.xy+=vec2(0.); tube=uRound>.5?0.:uR/(uR+abs(w)); ax*=sg; vz=-c.z; lnd=smoothstep(T-.42,T-.02,age); k=vec4(u*uAcross,b,f,u); gl_Position=projectionMatrix*c; }`,
      fragmentShader: COMMON + /* glsl */`uniform sampler2D tDepth;uniform vec2 uHRes,uNF;uniform float uK,uRound,uFlow,uHole,uFoot;varying vec4 k;varying float vz,tube,lnd,hl;varying vec2 ax;
      void main(){ float z=texture2D(tDepth,gl_FragCoord.xy/uHRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); if(zv<vz-.06)discard; float f=k.z,x=k.x; vec2 q=vec2(x*8.,k.y*4.2),q2=vec2(x*21.+5.,k.y*8.); float a=noise(q),b=noise(q2),c=noise(vec2(x*47.,k.y*15.)); float st=a*.48+b*.32+c*.20; float g=(noise(q+vec2(.12,0.))-a)*3.2+(noise(q2+vec2(.12,0.))-b)*2.;
        float rag=(a-.5)*1.1+(b-.5)*.7; float ed=uRound>.5?1.:1.-smoothstep(.62,1.,abs(k.w)+rag*f); float th=mix(-.35,uHole,pow(f,1.15))-lnd*.24*uFoot; float bd=smoothstep(th,th+.26,st); float w=ed*bd*mix(.95,.62,f)*uK*mix(.6,1.,uFlow); w=max(w,ed*.16*f*uK*smoothstep(.62,.45,uHole)); w*=1.+lnd*uFoot*.5*smoothstep(.2,.6,b); w*=smoothstep(.7,2.6,vz); { float H=mix(.26,.62,uFoot); w*=smoothstep(0.,H,hl+(a-.5)*H*1.1+(b-.5)*H*.7+.02); } if(w<.01)discard;
        float foam=clamp(.03+.20*uFoot+f*f*(.40+.24*uFoot)+(st-.47)*f*1.5+(1.-abs(bd*2.-1.))*.45*f+lnd*(.18+.45*uFoot),.03,1.1); vec2 n=ax*(k.w*tube*.9+g*.42*(1.-f*.4)); gl_FragColor=vec4(n*w,foam*w,w); }` });
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
  }
  set(name, flow, land, t) { const e = this[name]; if (!e) return; if (flow > .004 && !e.open) { e.open = true; e.u.uT0.value = t; e.u.uT1.value = 1e9; e.t0 = t; } if (flow <= .004 && e.open) { e.open = false; e.u.uT1.value = t; e.t1 = t; } if (flow > .004) e.flow = flow; e.u.uFlow.value = e.flow; e.u.uLand.value = e.land = land; e.mesh.visible = e.open || (e.t1 !== undefined && t - e.t1 < e.u.uPer.value + .6); }
  // CPU 側でも同じ弾道を解き、着水時刻と位置を返す（波と音に渡す）
  landing(e, r1, r2) { const d = e.d, p = [...d.p], v = [...d.v], u = r1 * 2 - 1; if (d.ring) { const a = u * Math.PI; p[0] += Math.cos(a) * d.ring; p[2] += Math.sin(a) * d.ring; v[0] = Math.cos(a) * d.radial * (.8 + .4 * r2); v[2] = Math.sin(a) * d.radial * (.8 + .4 * r2); } else if (d.radial) { const a = u * Math.PI, k = d.radial * (.6 + .5 * r2); v[0] += Math.cos(a) * k; v[2] += Math.sin(a) * k; } else { { const q = u * (1 - (e.o.pinch ?? 0)); p[0] += d.w[0] * q; p[2] += d.w[2] * q; } const k = 1 + (r2 - .5) * .16; v[0] *= k; v[2] *= k; } const T = (v[1] + Math.sqrt(Math.max(0, v[1] * v[1] + 2 * g9 * Math.max(p[1] - e.land, .02)))) / g9; return { x: p[0] + v[0] * T, z: p[2] + v[2] * T, T, vy: g9 * T - v[1] }; }
}
// 粒の絵を水に仕上げる：厚みの傾きから面の向きを作り、背景を曲げて透かす
export const compositeFrag = COMMON + /* glsl */`
uniform sampler2D tScene,tDepth,tFalls;uniform vec2 uRes;uniform vec3 uAmb;uniform float uLampK;varying vec2 vUv;
void main(){ vec4 f=texture2D(tFalls,vUv); vec2 e=2.2/uRes; float a=0.; vec4 l=texture2D(tFalls,vUv-vec2(e.x,0.)),r=texture2D(tFalls,vUv+vec2(e.x,0.)),d=texture2D(tFalls,vUv-vec2(0.,e.y)),u=texture2D(tFalls,vUv+vec2(0.,e.y)); f=(f*2.+l+r+d+u)/6.; float w=f.a; if(w<.03)discard;
  a=smoothstep(.06,.42,w); vec2 gr=vec2(l.a-r.a,d.a-u.a)/(w+.25); vec2 nxy=clamp(f.xy/w*.55+gr*.8,-.95,.95); vec3 n=normalize(vec3(nxy,sqrt(max(1.-dot(nxy,nxy),.08)))); vec3 nw=normalize((vec4(n,0.)*viewMatrix).xyz);
  float foam=clamp(f.b/w,0.,1.2); float body=smoothstep(.10,1.6,w);
  vec3 bg=texture2D(tScene,clamp(vUv+n.xy*vec2(1./uAspect,1.)*.030*body*(1.-.7*foam),.002,.998)).rgb; vec3 V=vec3(0.,0.,1.); float fr=.03+.97*pow(1.-n.z,4.);
  vec3 clear=bg*mix(vec3(1.),vec3(.72,.93,.93),body)+seaBase(nw.y*.7+.35)*(fr*.75+.05); vec3 li=uAmb*(.72+.17*nw.y)+uSunCol*.155*(.45+.55*sat(dot(nw,uSunDir)*.7+.3))+uLampCol*uLampK*.16;
  vec3 white=vec3(.86,.95,.96)*li; float k=foam*max(smoothstep(.08,.75,w),smoothstep(.40,.80,foam)*smoothstep(.0,.10,w))*.86; /* しぶきのふちは、うしろの暗い底を写さず白いまま薄れる */ vec3 c=mix(clear,white,k); float sp=pow(sat(dot(reflect(-normalize(vec3(0.,.1,1.)),nw),uSunDir)),40.); c+=uSunCol*sp*.27*(1.-k*.7); c+=vec3(.8,.95,1.)*pow(1.-n.z,3.)*.10*body;
  gl_FragColor=vec4(c,a*mix(.80,.97,max(k,body*.6))); }`;
// 水煙：着水点のまわりにただよう、やわらかい霧
export class Mist { constructor(scene, depthU) { this.s = scene; this.u = depthU; this.items = []; }
  add(o) { const n = o.n ?? 14, q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('id', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i + (o.seed ?? 0)), 1)); q.instanceCount = n;
    const u = { uC: { value: new THREE.Vector3(...o.p) }, uE: { value: new THREE.Vector3(...o.e) }, uK: { value: 0 }, uS: { value: o.size ?? 1 }, uUp: { value: o.up ?? .6 } };
    const m = new THREE.ShaderMaterial({ uniforms: shared({ ...u, ...this.u }), transparent: true, depthWrite: false, depthTest: false, vertexShader: COMMON + `attribute float id;uniform vec3 uC,uE;uniform float uS,uUp;varying vec2 q;varying float a,vz;float h(float n){return fract(sin(n*12.9898)*43758.5453);}void main(){q=position.xy;float P=2.6+h(id)*1.8;float t=uTime/P+h(id*3.);float c=floor(t),f=fract(t);float s=id+c*7.;vec3 p=uC+(vec3(h(s),h(s*2.),h(s*3.))*2.-1.)*uE+vec3(0.,f*uUp,0.);a=sin(f*3.14159);vec4 v=viewMatrix*vec4(p,1.);v.xy+=q*uS*(.6+.8*f);vz=-v.z;gl_Position=projectionMatrix*v;}`, fragmentShader: COMMON + `uniform sampler2D tDepth;uniform vec2 uRes,uNF;uniform float uK;varying vec2 q;varying float a,vz;void main(){float r=dot(q,q);if(r>1.)discard;float z=texture2D(tDepth,gl_FragCoord.xy/uRes).r;float zv=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float s=smoothstep(0.,1.2,zv-vz)*smoothstep(.5,2.5,vz);float n=noise(q*2.3+vz+uTime*.3);float k=pow(1.-r,1.6)*a*s*uK*(.55+.6*n);gl_FragColor=vec4(vec3(.62,.86,.88)*1.05,k*.20);}` });
    const mesh = new THREE.Mesh(q, m); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 20; this.s.add(mesh); const e = { mesh, u, set(k) { u.uK.value = k; mesh.visible = k > .01; } }; this.items.push(e); return e; } }
