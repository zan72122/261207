// The sea, the canal and the fountain. One opaque surface at y=0: planar mirror stretched by wave slopes, moon glitter, ripples and wakes, light of the lamps in the water.
import * as THREE from 'three';
import { material, U, NG } from './shared.js';
import { waveTexture } from './water_waves.js';
import { createMirror } from './water_reflect.js';
import { createFountain } from './water_fountain.js';
export const MAP_RECT = [-46, -18, 1 / 122, 1 / 65];                     // same rectangle as tools/gen_water.py
const LW = 176, LH = 96, LR = [-46, -18, 122 / LW, 65 / LH], RIPW = 64, NR = 128, TORO = 40;
const Q = { low: { w: 384, h: 192, s: 0, every: 2, rip: 256 }, mid: { w: 576, h: 288, s: 4, every: 2, rip: 384 }, high: { w: 768, h: 384, s: 4, every: 2, rip: 512 } };

const SWELL = /* glsl */`float swell(vec2 p,float t){ return .016*sin(dot(p,vec2(.55,.83))*1.05-t*1.35)+.012*sin(dot(p,vec2(-.71,.70))*1.7+t*1.7+1.3)+.010*sin(dot(p,vec2(.95,-.3))*.62-t*1.05+4.); }`;
const swellJS = (x, z, t) => .016 * Math.sin((x * .55 + z * .83) * 1.05 - t * 1.35) + .012 * Math.sin((x * -.71 + z * .70) * 1.7 + t * 1.7 + 1.3) + .010 * Math.sin((x * .95 - z * .3) * .62 - t * 1.05 + 4);

const FRAG = SWELL + /* glsl */`
vec4 okv(vec4 c){ uvec4 b=floatBitsToUint(c)&0x7fffffffu; return vec4(b.x<0x447a0000u?c.x:0.,b.y<0x447a0000u?c.y:0.,b.z<0x447a0000u?c.z:0.,b.w<0x447a0000u?c.w:0.); }   // a broken or endless value (above 1000) in the mirror picture must not spread down the water
in vec3 vP; uniform sampler2D uWav,uSharp,uStrA,uStrB,uFoot,uMap,uRip,uLamp; uniform mat4 uReflM; uniform vec4 uMapR,uRipR; uniform vec2 uPx; uniform vec3 uDbg;
// slopes of one wave layer: c,s = rotation, k = 1/tile, v = scroll, returns slope xz and lost variance
vec3 wl(vec2 p,vec2 r,float k,vec2 v,float a){ vec2 q=vec2(r.x*p.x+r.y*p.y,-r.y*p.x+r.x*p.y)*k+v*uTime; vec3 t=texture(uWav,q).rgb; vec2 s=vec2(r.x*t.x-r.y*t.y,r.y*t.x+r.x*t.y); return vec3(s*a,max(t.z-dot(t.xy,t.xy),0.)*a*a); }
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
// one level of moon glints: every cell of the sea holds a facet that swings slowly; it flashes when it happens to mirror the moon
float glint(vec2 g,float lv,float hq,vec2 want,vec2 mean,float sig,float D,vec2 va,float sn){
  float cw=exp2(lv), al=cw*max(cw/(uPx.x*6.*hq)*.62,1.); vec2 cell=vec2(cw,al), c=g/cell, id=floor(c); uvec3 h=pcg(uvec3(ivec3(id,lv+40.))); vec3 r=vec3(h&0xffffu)/65535.; float r2=float(h.x>>16u)/65535., r3=float(h.y>>16u)/65535.;
  vec2 dw=(c-id-.5-(r.xy-.5)*.5)*cell; vec2 px=vec2(dw.x*va.y-dw.y*va.x,dot(dw,va)*sn)/(D*uPx.x); float sz=1.25+1.9*r3*r3; float dt=exp(-dot(px,px)*vec2(1.,2.2).y/(sz*sz)*.9); if(dt<.02) return 0.;
  float w=.7+1.5*r2; vec2 sc=mean+sig*1.55*(.25+r3)*vec2(cos(r.z*6.283+uTime*w),sin(r.x*6.283+uTime*w*.83)); vec2 e=(want-sc)/(.30*sig); return dt*exp(-dot(e,e))*(.35+1.3*r2*r2); }
void main(){
  vec3 P=vP, v=P-cameraPosition; float D=length(v); vec3 V=-v/D; vec2 p=P.xz; float sn=max(V.y,.004); vec2 va=normalize(v.xz+1e-5);
  vec4 m=vec4(1,1,1,1); vec2 mq=(p-uMapR.xy)*uMapR.zw; if(mq.x>0.&&mq.y>0.&&mq.x<1.&&mq.y<1.) m=textureLod(uMap,mq,0.); vec2 eb=min(mq,1.-mq); m.rgb=mix(vec3(1),m.rgb,smoothstep(0.,.05,min(eb.x,eb.y))); float edge=m.b*4.;
  // open sea is livelier than the harbour; patches of breeze break the tiling
  float sea=smoothstep(14.,120.,max(p.y,abs(p.x-8.)-46.)); float br=texture(uWav,p*.0053+uTime*.0011).a*.55+texture(uWav,p.yx*.0147-uTime*.002).a*.45; br=clamp(1.+.42*br,.35,1.9);
  float A=mix(.62,1.75,sea)*br*mix(.55,1.,smoothstep(0.,2.5,edge));
  vec3 a=wl(p,vec2(.9553,.2955),.43,vec2(.021,.062),.046*A); a+=wl(p+17.,vec2(.6216,-.7833),.317,vec2(-.028,.041),.044*A);
#ifndef LOWQ
  a+=wl(p,vec2(-.4161,.9093),.131,vec2(.011,.030),.042*A);
#endif
  a+=wl(p,vec2(.7961,.6052),.0437,vec2(-.006,.013),mix(.026,.06,sea)*mix(.8,1.,br*.5));
  vec2 s=a.xy; float var=a.z+.00045;
  if(edge<1.3&&edge>.02){ const vec2 o=vec2(.0018,.0); float dx=textureLod(uMap,mq+o.xy,0.).b-textureLod(uMap,mq-o.xy,0.).b, dz=textureLod(uMap,mq+o.yx,0.).b-textureLod(uMap,mq-o.yx,0.).b; vec2 n=vec2(dx,dz*.53); float l=length(n); if(l>1e-4) s+=n/l*.075*sin(edge*17.-uTime*2.6+sin(p.x*1.3+p.y*.9)*2.)*exp(-edge*2.6)*(.6+.4*sin(uTime*.7+p.x)); }   // lapping at piles and walls
  float churn=0.; vec2 rq=(p-uRipR.xy)*uRipR.z; if(uRipR.w>.5&&rq.x>0.&&rq.y>0.&&rq.x<1.&&rq.y<1.){ vec4 r=texture(uRip,rq); s+=r.xy; var+=r.z*.012; churn=r.z; }
  float sl=length(s); s*=min(1.,.5/max(sl,1e-3));
  vec3 N=normalize(vec3(-s.x,1.,-s.y)); vec3 R=reflect(-V,N); float sd=sqrt(var);
  R.y=max(R.y,0.)+.55*sd*(1.-smoothstep(0.,.35,sn)); R.y=max(R.y,.004); R=normalize(R);                       // at grazing angles only the wave faces turned to us are seen
  // mirror lookup: the ray is followed for the distance stored by the blur pass, so contacts stay put
  vec3 P0=vec3(P.x,0.,P.z);
  vec4 b0=uReflM*vec4(P0+reflect(-V,vec3(0,1,0))*40.,1.); float hd=max(textureLod(uStrA,b0.xy/b0.w,0.).a,.05); vec4 q=uReflM*vec4(P0+R*hd,1.); vec2 u=q.xy/q.w; float far=hd/(hd+D);
  float bl=degrees(2.*sd)*sqrt(far)*(1.-.25*smoothstep(.2,.7,sn)); vec3 c0=textureLod(uSharp,u,0.).rgb, c1=textureLod(uStrA,u,0.).rgb, cb=textureLod(uStrB,b0.xy/b0.w,0.).rgb; vec4 c24=textureLod(uStrB,u,0.); vec3 c2=c24.rgb;
  if(okv(vec4(c0,0.)).rgb!=c0) c0=c1; c0*=min(1.,9./max(max(c0.r,max(c0.g,c0.b)),1e-3)); vec4 q0=uReflM*vec4(P0,1.); vec2 beh=1.-smoothstep(vec2(-.012),vec2(-.001),vec2(textureLod(uFoot,u,0.).r,c24.a)-q0.y/q0.w); c0=mix(c0,cb,beh.x); c1=mix(c1,cb,beh.x); c2=mix(c2,cb,beh.y);
  vec3 rf=mix(mix(c0,c1,smoothstep(.25,1.6,bl)),c2,.8*smoothstep(1.6,6.,bl));
  vec3 ex=max(c2-.10,0.); rf+=ex*(.55+.25*br)*smoothstep(.02,.2,far)*smoothstep(.0,.35,(ex.r-ex.b)/(ex.r+ex.b+.02));                 // under the broken dashes of every flame lies a soft column
  float wm=smoothstep(.10,.55,(rf.r-rf.b)/(rf.r+rf.b+.01)); rf*=mix(.86,1.+2.1*smoothstep(.04,.9,rf.r),wm);
  // fresnel of a rough surface
  float cv=max(dot(N,V),.012), F=.02+.98*pow(1.-cv,5.*exp(-1.9*sd))/(1.+9.*pow(var,.75)); F=max(F,.045);
  // the water itself: deep blue-green, lit by sky, moon and the lamps above it
  vec4 lm=textureLod(uLamp,(p-vec2(-46.,-18.))/vec2(122.,65.),0.); lm.rgb*=lm.rgb*4.; vec2 le=smoothstep(vec2(0),vec2(.04),mq)*smoothstep(vec2(0),vec2(.04),1.-mq); lm.rgb*=le.x*le.y;
  float up=1.-F; vec3 body=vec3(.030,.150,.165)*(uSkyCol*(.25+.75*m.g)+uMoonCol*.045*m.r)*(.72+.28*smoothstep(0.,3.,edge)); body*=1.+3.2*dot(s,uMoonDir.xz); body+=vec3(.030,.128,.088)*(lm.rgb+lanternDiffuse(P,N,.3))*(1.+2.*s.x);
  body+=(uSkyCol+uMoonCol*.22*m.r)*churn*(.6+.5*br)*.10;                                                      // stirred water behind a boat is a little milky
  // moon: a wide soft sheen and separate glints, both from the slope that would mirror the moon
  vec3 H=normalize(V+uMoonDir); vec2 want=-H.xz/max(H.y,.05); float sg=mix(.072,.118,smoothstep(.0,.8,sea+.25*smoothstep(12.,60.,D)))*(.75+.25*br); float nr=smoothstep(5.,45.,D); vec2 dl=want-s*mix(1.25,.9,nr); float s2=sg*sg*mix(.16,.80,nr)+.0004; float pr=exp(-.5*dot(dl,dl)/s2)/(6.283*s2);
  float fh=.02+.98*pow(1.-sat(dot(V,H)),5.); float hy=H.y*H.y; vec3 mc=uMoonCol*m.r; float sh=fh*min(pr/(4.*max(sn,.06)*hy*hy),220.); vec3 gl=mc*sh*mix(.34,.16,nr);
  if(pr>.02&&D>3.){ vec2 md=normalize(uMoonDir.xz); vec2 g=vec2(p.x*md.y-p.y*md.x,dot(p,md)); vec2 vg=vec2(va.x*md.y-va.y*md.x,dot(va,md)); float lv=log2(D*uPx.x*6.), f=fract(lv); lv=floor(lv);
    float e=glint(g,lv,uPx.y,want,s*.8,sg,D,vg,sn)*(1.-f)+glint(g,lv+1.,uPx.y,want,s*.8,sg,D,vg,sn)*f; gl+=mc*e*smoothstep(3.,9.,D)*(5.+8.*smoothstep(.5,.05,sn)); }
  // fog: the mirror picture already carries the haze of its whole path
  vec3 fo=applyFog(vec3(0),P); float T=applyFog(vec3(1),P).g-fo.g; vec3 c=F*rf+(1.-F)*(body*T+fo)+gl*mix(T,1.,.35);
  if(uDbg.x>.5) c=uDbg.x<1.5?N.xzy*.5+.5:uDbg.x<2.5?rf:uDbg.x<3.5?vec3(hd/40.):uDbg.x<4.5?gl:uDbg.x<5.5?body*10.:vec3(F);
  outColor=vec4(c,1.); }`;

function seaGeometry() {
  const grade = (lo, a, b, hi, st) => { const o = []; for (let x = a, d = st; x > lo;) { d *= 1.42; x -= d; o.unshift(Math.max(x, lo)); } const n = Math.round((b - a) / st); for (let i = 0; i <= n; i++) o.push(a + (b - a) * i / n); for (let x = b, d = st; x < hi;) { d *= 1.42; x += d; o.push(Math.min(x, hi)); } return o; };
  const snap = (v, t) => { let k = 0; for (let i = 1; i < v.length; i++) if (Math.abs(v[i] - t) < Math.abs(v[k] - t)) k = i; v[k] = t; };
  const X = grade(-4200, -44, 74, 4200, 1.25), Z = grade(-90, -16, 48, 4200, 1.25); snap(X, -38); snap(X, -5.03); snap(X, -.97); snap(X, 35); snap(Z, 5.97); snap(Z, -16.02);
  const pos = [], idx = [], id = new Map(), v = (i, j) => { const k = j * X.length + i; let n = id.get(k); if (n === undefined) { n = pos.length / 3; id.set(k, n); pos.push(X[i], 0, Z[j]); } return n; };
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { const x = (X[i] + X[i + 1]) / 2, z = (Z[j] + Z[j + 1]) / 2; if (z < 5.97 && x > -38 && x < 35 && !(x > -5.03 && x < -.97 && z > -16.02)) continue; const a = v(i, j), b = v(i + 1, j), c = v(i, j + 1), d = v(i + 1, j + 1); idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); return g;
}

/** rings and wakes: slopes added up in a small texture that follows the camera. One instanced draw, nothing when the water is quiet. */
function createRipples(renderer) {
  const N = NR, A = new Float32Array(N * 4), B = new Float32Array(N * 4), L = Array.from({ length: N }, () => ({ t: -1, x: 0, z: 0, life: 1, amp: 0, lam: .4, c: .6, r0: 0, rough: 0 })), par = { value: new THREE.Vector4(0, 0, 1 / RIPW, 0) }, tex = { value: null };
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const ia = new THREE.InstancedBufferAttribute(A, 4), ib = new THREE.InstancedBufferAttribute(B, 4); ia.setUsage(THREE.DynamicDrawUsage); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', ia); g.setAttribute('iB', ib); g.instanceCount = 0;
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, uniforms: { uR: par }, side: THREE.DoubleSide,
    vertexShader: `in vec3 position; in vec4 iA,iB; uniform vec4 uR; out vec2 vQ; out vec4 a; out vec4 b; void main(){ float e=iA.z+iB.y*2.4; vQ=position.xy*e; a=iA; b=iB; vec2 w=(iA.xy+vQ-uR.xy)*uR.z*2.-1.; gl_Position=vec4(w,0.,1.); }`,
    fragmentShader: `precision highp float; in vec2 vQ; in vec4 a; in vec4 b; out vec4 o; void main(){ float r=length(vQ), x=r-a.z, e=exp(-x*x/(b.y*b.y)); vec2 d=vQ/max(r,.04); o=vec4(d*b.x*e*cos(6.2832*x/a.w),b.z*exp(-r*r/(b.w*b.w)),0.); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; const sc = new THREE.Scene(); sc.add(mesh); sc.matrixWorldAutoUpdate = false; const cam = new THREE.Camera(); let rt = null, k = 0, dirty = true; const col = new THREE.Color(), em = [];
  const add = (x, z, amp, lam, life, c, rough = 0, r0 = 0) => { const o = L[k = (k + 1) % N]; o.t = 0; o.x = x; o.z = z; o.amp = amp; o.lam = lam; o.life = life; o.c = c; o.rough = rough; o.r0 = r0; };
  return { par, tex, setRes(n) { rt?.dispose(); rt = new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); tex.value = rt.texture; dirty = true; },
    ripple(x, z, p = 1) { p = Math.min(Math.max(p, .1), 3); add(x, z, .20 * p, .34 + .14 * p, 2.6 + .7 * p, .62); add(x, z, .11 * p, .26 + .1 * p, 1.8 + .5 * p, .40); },
    // call it every frame from a moving boat; it lays one ring every half metre and the rings add up to a V
    wake(x, z, dir, speed = 1) { let e = null; for (const q of em) if ((q.x - x) ** 2 + (q.z - z) ** 2 < 4) { e = q; break; } if (!e) { if (em.length > 15) em.shift(); em.push(e = { x: 1e6, z, }); e.x = x; e.z = z; return; } if ((e.x - x) ** 2 + (e.z - z) ** 2 < .3) return; e.x = x; e.z = z; const s = Math.min(Math.abs(speed), 3.5); add(x, z, .10 + .09 * s, .62 + .14 * s, 5.2, .55, .8 * Math.min(s, 1.5), .3); },
    update(dt) { let n = 0; for (const o of L) { if (o.t < 0) continue; o.t += dt; if (o.t > o.life) { o.t = -1; continue; } const R = o.r0 + o.c * o.t, f = 1 - o.t / o.life, wd = o.lam * (.55 + .35 * o.t); A.set([o.x, o.z, R, o.lam], n * 4); B.set([o.amp * f * Math.min(1, o.t * 6) / (1 + .55 * R), wd, o.rough * f, .5 + .25 * o.t], n * 4); n++; } g.instanceCount = n; ia.needsUpdate = ib.needsUpdate = n > 0; return n; },
    render(cam0) { const n = g.instanceCount; par.value.w = n ? 1 : 0; if (!n && !dirty) return 0; const e = cam0.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, st = RIPW / rt.width; par.value.x = Math.round((e[12] - e[8] / l * 22 - RIPW / 2) / st) * st; par.value.y = Math.round((e[14] - e[10] / l * 22 - RIPW / 2) / st) * st;
      const p = renderer.getRenderTarget(), ac = renderer.autoClear, ca = renderer.getClearAlpha(); renderer.getClearColor(col); renderer.setClearColor(0, 0); renderer.autoClear = true; renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(p); renderer.autoClear = ac; renderer.setClearColor(col, ca); dirty = false; return n ? 1 : 0; } };
}

/** light of lamps and floating lanterns inside the water: a tiny map filled on the CPU, uploaded only when something changes */
function createLampMap(ctx) {
  const N = LW * LH, data = new Uint8Array(N * 4), acc = new Float32Array(N * 3), base = new Float32Array(N * 3), tex = new THREE.DataTexture(data, LW, LH, THREE.RGBAFormat); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const cell = (c, r, f, col) => { const [x0, z0, sx, sz] = LR, i0 = Math.max(0, Math.floor((c[0] - r - x0) / sx)), i1 = Math.min(LW - 1, Math.ceil((c[0] + r - x0) / sx)), j0 = Math.max(0, Math.floor((c[2] - r - z0) / sz)), j1 = Math.min(LH - 1, Math.ceil((c[2] + r - z0) / sz)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x0 + (i + .5) * sx - c[0], dz = z0 + (j + .5) * sz - c[2]; f((j * LW + i), dx * dx + dz * dz); } };
  const groups = new Map(); for (const l of ctx.anchors?.lamps || []) { const [x, y, z] = l.p; if (z < 6 - l.r && !(x > -5 - l.r && x < -1 + l.r)) continue; let a = groups.get(l.g); if (!a) groups.set(l.g, a = { e: new Float32Array(N), on: -1 }); const r = l.r || 9; cell(l.p, r, (k, d2) => { const d = Math.sqrt(d2 + y * y), w = Math.max(0, 1 - (d / r) ** 4); a.e[k] += l.power * w * w / (d2 + y * y + .25) * (y / d); }); }
  const glows = []; let dirty = true, tm = 0, now = 0, n = 0;
  /** glow(x,z,color,power): call every frame for a drifting lantern (it follows the nearest one it already knows, and fades out when the calls stop) or once for a fixed light. */
  function glow(x, z, color = 0xffa050, power = 1) { let g = null, bd = .8; for (const q of glows) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd && q.seen !== now) { bd = d; g = q; } } if (!g) { if (glows.length >= TORO) return null; g = { x, z, p: 0, to: power, c: new THREE.Color(color), calls: 0, last: now, seen: -1 }; glows.push(g); } if (g.seen !== now) g.calls++; g.seen = g.last = now; g.x = x; g.z = z; g.to = power; dirty = true; return g; }
  function update(dt) {
    now += dt; tm += dt; for (let i = glows.length; i--;) { const g = glows[i]; if (g.calls > 3 && now - g.last > .5) g.to = 0; const d = g.to - g.p; if (Math.abs(d) > .004) { g.p += d * Math.min(1, dt * 2.2); dirty = true; } else if (g.to === 0) glows.splice(i, 1); }
    if (tm < .066) return; let bs = false; for (const [k, a] of groups) { const v = U.uGL.value[k]; if (Math.abs(v - a.on) > .03 || (v === 0 && a.on > 0)) { a.on = v; bs = true; } } if (!bs && !dirty) return; tm = 0; dirty = false;
    if (bs) { base.fill(0); for (const [k, a] of groups) if (a.on > 0) { const c = U.uGCol.value[k], v = a.on; for (let i = 0; i < N; i++) { const e = a.e[i]; if (e > 0) { base[i * 3] += e * v * c.x; base[i * 3 + 1] += e * v * c.y; base[i * 3 + 2] += e * v * c.z; } } } }
    acc.set(base); for (const g of glows) cell([g.x, 0, g.z], 2.9, (k, d2) => { const w = Math.max(0, 1 - d2 / 8.4), e = g.p * 1.35 * w * w / (1 + d2 * 1.6); acc[k * 3] += e * g.c.r; acc[k * 3 + 1] += e * g.c.g; acc[k * 3 + 2] += e * g.c.b; });
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.min(255, Math.sqrt(acc[i * 3 + c] * .25) * 255 + .5); tex.needsUpdate = true; n++;
  }
  return { tex, glow, update, get glows() { return glows.length; }, get uploads() { return n; } };
}

export function createWater(ctx) {
  const { renderer } = ctx, wav = waveTexture(256, 7), mir = createMirror(ctx), rip = createRipples(renderer), lamp = createLampMap(ctx), stats = { draws: 0, tris: 0, skipped: 0, rendered: false, crop: 1, ripples: 0, glows: 0, meshTris: 0 };
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; const map = { value: white };
  new THREE.TextureLoader().load('assets/water_map.png', t => { t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; map.value = t; api.ready = true; }, undefined, () => { api.ready = true; });
  const px = { value: new THREE.Vector2(.001, 2) }, dbg = { value: new THREE.Vector3() };
  const mat = material({ vert: SWELL + 'out vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); w.y+=swell(w.xz,uTime)*(1.-smoothstep(35.,80.,distance(w.xz,cameraPosition.xz))); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; gl_Position.z=min(gl_Position.z,gl_Position.w*.999995); }', frag: FRAG,
    uniforms: { uWav: { value: wav }, uSharp: mir.out.sharp, uStrA: mir.out.streakA, uStrB: mir.out.streakB, uFoot: mir.out.foot, uReflM: mir.out.mat, uMap: map, uMapR: { value: new THREE.Vector4(...MAP_RECT) }, uRip: rip.tex, uRipR: rip.par, uLamp: { value: lamp.tex }, uPx: px, uDbg: dbg } });
  const mesh = new THREE.Mesh(seaGeometry(), mat); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.userData.noReflect = true; mesh.name = 'water'; mesh.matrixAutoUpdate = false; stats.meshTris = mesh.geometry.index.count / 3;
  const fountain = createFountain(ctx, wav); let q = 'high';
  function setQuality(v) { q = typeof v === 'number' ? (v < .34 ? 'low' : v < .75 ? 'mid' : 'high') : Q[v] ? v : 'high'; const o = Q[q]; mir.size(o.w, o.h, o.s); mir.every = o.every; rip.setRes(o.rip); const low = q === 'low'; if (!!mat.defines.LOWQ !== low) { if (low) mat.defines.LOWQ = 1; else delete mat.defines.LOWQ; mat.needsUpdate = true; } wav.anisotropy = low ? 1 : 4; }
  setQuality(typeof ctx.quality === 'string' || typeof ctx.quality === 'number' ? ctx.quality : 'high');
  const api = { mesh, fountain, stats, ready: false, mirror: mir, debug: dbg.value,
    /** once per frame before the main render. Draws the mirror (every 2nd frame) and the ripple map. */
    renderReflection(scene = ctx.scene, camera = ctx.camera) { px.value.set(2 * Math.tan(camera.fov * Math.PI / 360) / 834, 2 ** Math.round(Math.log2(Math.max(camera.matrixWorld.elements[13], .4)))); stats.ripples = rip.render(camera); const seen = mir.render(scene, camera, U); mesh.visible = seen; stats.draws = mir.stats.draws + stats.ripples; stats.tris = mir.stats.tris; stats.skipped = mir.stats.skipped; stats.crop = mir.stats.crop; stats.rendered = mir.stats.draws > 0; return seen; },
    setEvery(n) { mir.every = Math.max(1, n | 0); }, setQuality, get quality() { return q; },
    ripple: rip.ripple, wake: rip.wake, glow: lamp.glow, heightAt: (x, z) => swellJS(x, z, U.uTime.value),
    update(dt) { rip.update(dt); lamp.update(dt); stats.glows = lamp.glows; fountain.userData.update?.(dt); } };
  return api;
}
