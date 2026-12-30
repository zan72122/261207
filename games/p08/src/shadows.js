// Dynamic shadows: the moon (two orthographic depth maps) and the strongest lamp near the princess (one perspective depth map).
//   hybrid : only moving things (ctx.casters) are drawn; the shadows of the town are baked in the light maps as moon visibility
//   dynamic: the town (ctx.staticCasters) is drawn as well, so the same picture is made without any bake
//   none   : no dynamic shadow
// Receivers multiply ONLY the moon term by dynMoonShadow() and only lamp light by dynLampShadow(), so baked and dynamic
// shadows never darken a place twice.  Hardware depth comparison (sampler2DShadow) gives bilinear PCF for each tap.
import * as THREE from 'three';
import { U, MOON_DIR, NL } from './shared.js';

// light space: Uax (horizontal), Vax (up in the plane of the map), MOON_DIR (towards the moon)
const L = MOON_DIR.clone().normalize(), Uax = new THREE.Vector3(0, 1, 0).cross(L).normalize(), Vax = L.clone().cross(Uax).normalize();
const SINE = L.y, COSE = Math.hypot(L.x, L.z);
const v4 = (x, y, z, w) => new THREE.Vector4(x, y, z, w);

/** uniforms shared by reference with every receiving material */
export const SU = {
  uShN: { value: null }, uShF: { value: null }, uShL: { value: null },
  uShNM: { value: new THREE.Matrix4() }, uShFM: { value: new THREE.Matrix4() }, uShLM: { value: new THREE.Matrix4() },
  uShNS: { value: v4(1, 1, 1, .01) },      // near map: uv per metre (u, v), depth per metre, texel size in metres
  uShFS: { value: v4(1, 1, 1, .01) },      // far map: the same
  uShNR: { value: v4(1, 1, 0, 0) }, uShFR: { value: v4(1, 1, 0, 0) },   // uv rectangle that holds every caster of the map: outside it nothing is sampled
  uShLS: { value: v4(1, 0, 0, .002) },     // lamp map: uv per (metre / distance), depth a, depth b (z = a + b / distance), texel per distance
  uShLP: { value: v4(0, -99, 0, 1) }, uShLC: { value: new THREE.Vector3() },   // the lamp that owns the map
  uShOn: { value: v4(0, 0, 0, 0) },        // near on, far on, lamp strength 0..1, 1 = the town is drawn into the maps (mode 'dynamic')
  uShSoft: { value: v4(.012, .055, .9, .075) },   // moon penumbra near the caster / far from it (m), distance where it widens (m), lamp penumbra (m)
  uShU: { value: Uax }, uShV: { value: Vax },
};

export const SHADOW_GLSL = /* glsl */`
uniform highp sampler2DShadow uShN,uShF,uShL; uniform mat4 uShNM,uShFM,uShLM; uniform vec4 uShNS,uShFS,uShNR,uShFR,uShLS,uShLP,uShOn,uShSoft; uniform vec3 uShLC,uShU,uShV;
float shTap(highp sampler2DShadow s,vec2 q,float z){ return textureLod(s,vec3(q,z),0.); }
// q: uv + depth, t: uv per metre, g: depth change per metre along the map axes on the receiver plane, dz: depth of the "far caster" test, r0/r1: penumbra radii
// materials of the town define SHADOW_STATIC: no bias in hybrid mode and no work on faces turned from the moon
// four taps decide lit / dark for nearly every pixel; only the edge pays for the wide kernel
float shPCF(highp sampler2DShadow s,vec3 q,vec2 t,vec2 g,float dz,float r0,float r1){
 vec2 a=vec2(.92,.38)*r1,b=vec2(-.38,.92)*r1; float ga=dot(a,g),gb=dot(b,g); vec2 ta=a*t,tb=b*t;
 vec4 h=vec4(shTap(s,q.xy+ta,q.z+ga),shTap(s,q.xy-ta,q.z-ga),shTap(s,q.xy+tb,q.z+gb),shTap(s,q.xy-tb,q.z-gb)); float m=dot(h,vec4(1));
 if(m>3.999) return 1.; if(m<.001) return 0.;
 vec4 f=vec4(shTap(s,q.xy+ta,q.z+ga-dz*.5),shTap(s,q.xy-ta,q.z-ga-dz*2.),shTap(s,q.xy+tb,q.z+gb-dz*2.),shTap(s,q.xy-tb,q.z-gb-dz*.5));
 float k=(4.-dot(f,vec4(1)))/(4.-m); float r=mix(r0,r1,sat(k)); float o=shTap(s,q.xy,q.z)*1.5; float w=r/r1;
 a*=w; b*=w; ta*=w; tb*=w; ga*=w; gb*=w;
 o+=shTap(s,q.xy+ta,q.z+ga)+shTap(s,q.xy-ta,q.z-ga)+shTap(s,q.xy+tb,q.z+gb)+shTap(s,q.xy-tb,q.z-gb);
 vec2 c=(ta+tb)*.42,d=(ta-tb)*.42; float gc=(ga+gb)*.42,gd=(ga-gb)*.42;
 o+=shTap(s,q.xy+c,q.z+gc)+shTap(s,q.xy-c,q.z-gc)+shTap(s,q.xy+d,q.z+gd)+shTap(s,q.xy-d,q.z-gd);
 return o/9.5; }
bool shOut(vec2 q,vec4 r){ return q.x<r.x||q.y<r.y||q.x>r.z||q.y>r.w; }
float shMoonMap(highp sampler2DShadow s,mat4 M,vec4 S,vec3 P,vec3 n,float sn){
 float r1=max(uShSoft.y,S.w*1.5),r0=max(uShSoft.x,S.w*.75);
#ifdef SHADOW_STATIC
 float b=mix(.05,1.,uShOn.w);              // nothing static is in the map in hybrid mode: no bias, so no gap under the feet
#else
 float b=1.;
#endif
 vec3 q=(M*vec4(P+n*(S.w*1.35*sn+.004)*b+uMoonDir*(.006+S.w*.35)*b,1.)).xyz; q.z=clamp(q.z,0.,1.);
 vec2 g=vec2(dot(n,uShU),dot(n,uShV))*S.z/max(dot(n,uMoonDir),.24); return shPCF(s,q,S.xy,g,uShSoft.z*S.z,r0,r1); }
/** 1 = the moon reaches P, 0 = a caster in the maps blocks it. N: geometric normal */
float dynMoonShadow(vec3 P,vec3 N){
 if(uShOn.x+uShOn.y<.5) return 1.; float nl=dot(N,uMoonDir);
#ifdef SHADOW_STATIC
 if(nl<-.03) return 1.;                    // the moon never reaches this side: the caller's moon term is zero already
#endif
 float sn=sqrt(max(1.-nl*nl,0.));
 vec3 q=(uShNM*vec4(P,1.)).xyz; vec2 e=min(q.xy,1.-q.xy); float in0=uShOn.x*step(0.,q.z)*step(q.z,1.)*smoothstep(.015,.075,min(e.x,e.y)); float s=1.,f=1.;
 if(in0>0.&&!shOut(q.xy,uShNR)) s=shMoonMap(uShN,uShNM,uShNS,P,N,sn);
 if(in0<1.&&uShOn.y>.5){ q=(uShFM*vec4(P,1.)).xyz; e=min(q.xy,1.-q.xy); float in1=smoothstep(.0,.05,min(e.x,e.y))*step(q.z,1.); if(in1>0.&&!shOut(q.xy,uShFR)) f=mix(1.,shMoonMap(uShF,uShFM,uShFS,P,N,sn),in1); }
 return mix(f,s,in0); }
/** factor for the SUM of lamp light at P (baked or analytic): only the share that comes from the shadowed lamp is dimmed */
float dynLampShadow(vec3 P,vec3 N){
 if(uShOn.z<.004) return 1.; vec3 D=uShLP.xyz-P; float d=length(D); if(d>uShLP.w) return 1.; D/=d; float c=dot(N,D); if(c<=0.) return 1.;
 float tx=uShLS.w*d; vec3 Q=P+N*(tx*1.6*sqrt(max(1.-c*c,0.))+.006)+D*(.008+tx*.5); vec4 h=uShLM*vec4(Q,1.); if(h.w<=.05) return 1.; vec3 q=h.xyz/h.w; vec2 e=min(q.xy,1.-q.xy); float in0=smoothstep(0.,.08,min(e.x,e.y)); if(in0<=0.||q.z>=1.) return 1.;
 float r1=max(uShSoft.w,tx*1.5),r0=max(uShSoft.w*.2,tx*.75); vec2 t=vec2(uShLS.x/h.w); float dz=max(q.z-(uShLS.y+uShLS.z/max(h.w-.45,.2)),1e-5);
 float s=shPCF(uShL,q,t,vec2(0),dz,r0,r1); if(s>.999) return 1.;
 const vec3 Y=vec3(.3,.6,.1); float own=dot(uShLC,Y)*lampAtt(d,uShLP.w)*c,all=1e-5; for(int i=0;i<NL;i++){ vec3 l=uLP[i].xyz-P; float x=length(l); if(x<uLP[i].w) all+=dot(uLC[i],Y)*lampAtt(x,uLP[i].w)*max(dot(N,l/x),0.); }
 return 1.-min(own/max(all,own),1.)*uShOn.z*in0*(1.-s); }
`;

// ---------------------------------------------------------------- depth materials: one per vertex path, so nothing is ever recompiled
const depthVert = /* glsl */`
#include <skinning_pars_vertex>
uniform float uPancake;
void main(){ vec3 transformed=position;
#ifdef USE_SKINNING
 mat4 bX=getBoneMatrix(skinIndex.x),bY=getBoneMatrix(skinIndex.y),bZ=getBoneMatrix(skinIndex.z),bW=getBoneMatrix(skinIndex.w); vec4 sv=bindMatrix*vec4(transformed,1.);
 transformed=(bindMatrixInverse*(bX*sv*skinWeight.x+bY*sv*skinWeight.y+bZ*sv*skinWeight.z+bW*sv*skinWeight.w)).xyz;
#endif
 vec4 w=vec4(transformed,1.);
#ifdef USE_INSTANCING
 w=instanceMatrix*w;
#endif
 gl_Position=projectionMatrix*viewMatrix*(modelMatrix*w); if(uPancake>.5) gl_Position.z=max(gl_Position.z,-gl_Position.w); }`;
/** uniforms for custom depth materials: uPancake 1 while an orthographic map is drawn (clamp z to the near plane) */
export const DEPTH_U = { uPancake: { value: 1 } };
const mkDepth = () => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: DEPTH_U, vertexShader: depthVert, fragmentShader: 'void main(){}', side: THREE.DoubleSide, colorWrite: false, toneMapped: false });

export function createShadows(ctx) {
  const R = ctx.renderer, gl = R.getContext(), mats = { mesh: mkDepth(), skin: mkDepth(), inst: mkDepth() };
  const stats = { draws: 0, tris: 0, drawsMoon: 0, drawsLamp: 0, trisMoon: 0, trisLamp: 0, drawsStatic: 0, res: [0, 0, 0] };
  const scene = new THREE.Scene(); scene.matrixAutoUpdate = scene.matrixWorldAutoUpdate = false; scene.children = [];
  const proxies = new WeakMap(), groups = new WeakMap(), tmp = new THREE.Vector3(), fwd = new THREE.Vector3(), center = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);

  // ---- targets: 16-bit depth is 0.8 mm per step over 50 m; the colour side is one byte and is thrown away
  function target(n) {
    const d = new THREE.DepthTexture(n, n, THREE.UnsignedShortType); d.format = THREE.DepthFormat; d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; d.generateMipmaps = false;
    const t = new THREE.WebGLRenderTarget(n, n, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, stencilBuffer: false, depthTexture: d });
    return t;
  }
  const mkCam = ortho => { const c = ortho ? new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) : new THREE.PerspectiveCamera(60, 1, .4, 12); c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false; return c; };
  const near = { cam: mkCam(true), rt: null, tex: SU.uShN, mat: SU.uShNM, S: SU.uShNS, n: 1024, uMin: 0, uMax: 0, vMin: 0, vMax: 0, zMin: 0, zMax: 0, age: 1e9, live: false };
  const far = { cam: mkCam(true), rt: null, tex: SU.uShF, mat: SU.uShFM, S: SU.uShFS, n: 1024, uMin: 0, uMax: 0, vMin: 0, vMax: 0, zMin: 0, zMax: 0, age: 1e9, live: false };
  const lamp = { cam: mkCam(false), rt: null, tex: SU.uShL, mat: SU.uShLM, n: 512, age: 1e9, live: false, k: 0, pos: v4(0, -99, 0, 1), has: false };
  function alloc(m, n) {
    if (m.rt && m.rt.width === n) return; if (m.rt) { m.rt.depthTexture.dispose(); m.rt.dispose(); }
    m.n = n; m.rt = target(n); m.age = 1e9; m.live = false; const keep = R.getRenderTarget(), f = R.getActiveCubeFace(), l = R.getActiveMipmapLevel();
    R.setRenderTarget(m.rt); R.clear(true, true, false); R.setRenderTarget(keep, f, l); m.tex.value = m.rt.depthTexture;
  }

  // ---- proxies: they share geometry, skeleton, instances and world matrix with the visible mesh, but live in their own scene with a depth material
  function proxy(src) {
    let p = proxies.get(src);
    if (!p) {
      const cm = src.userData.depthMaterial;
      if (src.isSkinnedMesh) { p = new THREE.SkinnedMesh(src.geometry, cm || mats.skin); p.bindMode = src.bindMode; }
      else if (src.isInstancedMesh) { p = new THREE.InstancedMesh(src.geometry, cm || mats.inst, 0); }
      else p = new THREE.Mesh(src.geometry, cm || mats.mesh);
      p.matrixAutoUpdate = p.matrixWorldAutoUpdate = false; p.frustumCulled = false; p.userData = { src, sphere: new THREE.Sphere(), local: null, geo: null }; proxies.set(src, p);
    }
    p.geometry = src.geometry; p.matrixWorld = src.matrixWorld; const cm = src.userData.depthMaterial; if (cm && p.material !== cm) p.material = cm;
    if (src.isSkinnedMesh) { p.skeleton = src.skeleton; p.bindMatrix = src.bindMatrix; p.bindMatrixInverse = src.bindMatrixInverse; }
    if (src.isInstancedMesh) { p.instanceMatrix = src.instanceMatrix; p.count = src.count; }
    return p;
  }
  /** world bounding sphere; an instanced mesh without its own boundingSphere is never culled */
  function bound(p) {
    const src = p.userData.src, s = p.userData.sphere;
    if (src.isInstancedMesh) { if (!src.boundingSphere) { s.radius = 1e4; s.center.setFromMatrixPosition(src.matrixWorld); return s; } s.copy(src.boundingSphere).applyMatrix4(src.matrixWorld); return s; }
    const own = src.isSkinnedMesh && src.boundingSphere, g = src.geometry; if (!own && !g.boundingSphere) g.computeBoundingSphere(); s.copy(own || g.boundingSphere).applyMatrix4(src.matrixWorld);
    if (src.isSkinnedMesh) s.radius = s.radius * (own ? 1.2 : 1.35) + .1;                    // arms, sitting, waving
    return s;
  }
  const seen = o => { let top = o; for (; o; o = o.parent) { if (!o.visible) return false; top = o; } return top === ctx.scene; };
  const triCount = p => { const g = p.geometry, n = g.index ? g.index.count : g.attributes.position.count, d = g.drawRange; return Math.max(0, Math.min(n, d.start + d.count) - d.start) / 3 * (p.isInstancedMesh ? p.count : 1); };
  function collect(list, out, isStatic) {
    for (const o of list) {
      if (!o) continue;
      if (!o.isMesh) { let m = groups.get(o); if (!m || !m.length) { m = []; o.traverse(c => { if (c.isMesh) m.push(c); }); groups.set(o, m); } collect(m, out, isStatic); continue; }
      if (o.userData.noShadow || !seen(o) || (o.isInstancedMesh && !o.count)) continue;
      const p = proxy(o), t = triCount(p); if (!t) continue; const s = bound(p), u = p.userData; u.tris = t; u.u = s.center.dot(Uax); u.v = s.center.dot(Vax); u.l = s.center.dot(L); u.r = s.radius; u.st = isStatic; out.push(p);
    }
    return out;
  }

  // ---- fitting
  /** cover the ground |x| <= half around c, for receivers between y0 and y1 above c.y; the origin is rounded to whole texels so edges do not crawl */
  function fit(m, c, half, y0, y1, toward, away) {
    const n = m.n, w = half * 2, h = w * SINE + (y1 - y0) * COSE, tu = w / n, tv = h / n, vc = c.dot(Vax) + (y0 + y1) / 2 * COSE;
    const u = Math.round(c.dot(Uax) / tu) * tu, v = Math.round(vc / tv) * tv, l = Math.round(c.dot(L)), range = toward + away, cam = m.cam;
    Object.assign(m, { uMin: u - w / 2, uMax: u + w / 2, vMin: v - h / 2, vMax: v + h / 2, zMin: l - away, zMax: l + toward, w, h });
    center.set(0, 0, 0).addScaledVector(Uax, u).addScaledVector(Vax, v).addScaledVector(L, l + toward);
    cam.matrixWorld.makeBasis(Uax, Vax, L).setPosition(center); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.near = 0; cam.far = range; cam.updateProjectionMatrix();
    m.next = [v4(1 / w, 1 / h, 1 / range, Math.max(tu, tv)), new THREE.Matrix4().multiplyMatrices(bias, cam.projectionMatrix).multiply(cam.matrixWorldInverse)];
  }
  const touches = (m, u) => u.u + u.r > m.uMin && u.u - u.r < m.uMax && u.v + u.r > m.vMin && u.v - u.r < m.vMax && u.l + u.r > m.zMin;
  /** the whole silhouette (and so the whole shadow, which has the same u, v) lies in the solid part of the map */
  const inside = (m, u, e) => m.live && u.u - u.r > m.uMin + m.w * e && u.u + u.r < m.uMax - m.w * e && u.v - u.r > m.vMin + m.h * e && u.v + u.r < m.vMax - m.h * e && u.l - u.r > m.zMin;
  /** uv rectangle of all silhouettes, widened by the penumbra */
  function rect(m, list, out) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of list) { const u = p.userData; a = Math.min(a, u.u - u.r); c = Math.max(c, u.u + u.r); b = Math.min(b, u.v - u.r); d = Math.max(d, u.v + u.r); }
    const e = Math.max(SU.uShSoft.value.y, m.next[0].w * 1.5) + m.next[0].w * 2; out.set((a - e - m.uMin) / m.w, (b - e - m.vMin) / m.h, (c + e - m.uMin) / m.w, (d + e - m.vMin) / m.h);
  }
  function draw(m, list, ortho, key) {
    DEPTH_U.uPancake.value = ortho ? 1 : 0; scene.children = list; R.setRenderTarget(m.rt); R.autoClear = false; R.clear(true, true, false);
    if (list.length) R.render(scene, m.cam);
    gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);       // the byte of colour never leaves the tile memory
    let t = 0; for (const p of list) { t += p.userData.tris; if (p.userData.st) stats.drawsStatic++; } stats['draws' + key] += list.length; stats['tris' + key] += t; m.live = true; m.age = 0;
  }

  // ---- lamp choice: the strongest light at the focus, with hysteresis; a change fades out, moves, fades in
  const lumOf = i => { const c = U.uLC.value[i]; return c.x * .3 + c.y * .6 + c.z * .1; };
  const power = (i, f) => { const p = U.uLP.value[i], l = lumOf(i); if (l < 1e-4) return 0; const d = Math.hypot(p.x - f.x, p.y - f.y - .9, p.z - f.z); if (p.y < f.y + .7 || d > p.w) return 0; const w = Math.max(0, 1 - (d / p.w) ** 4); return l * w * w / (d * d + .25); };
  function pickLamp(f, dt) {
    let best = -1, bp = 0, cur = -1; const P = U.uLP.value;
    for (let i = 0; i < NL; i++) { const w = power(i, f); if (w > bp) { bp = w; best = i; } if (lamp.has && Math.hypot(P[i].x - lamp.pos.x, P[i].y - lamp.pos.y, P[i].z - lamp.pos.z) < .3) cur = i; }
    const cp = cur >= 0 ? power(cur, f) : 0, stay = cur >= 0 && cp > 0 && (best === cur || cp * 1.35 > bp), step = dt / .28;
    if (stay) lamp.k = Math.min(1, lamp.k + step); else lamp.k = Math.max(0, lamp.k - step);
    if (cur >= 0) { lamp.pos.copy(P[cur]); SU.uShLC.value.copy(U.uLC.value[cur]); }
    if (lamp.k <= 0) { lamp.has = best >= 0; if (best >= 0 && best !== cur) { lamp.pos.copy(P[best]); SU.uShLC.value.copy(U.uLC.value[best]); lamp.age = 1e9; } }
    SU.uShLP.value.copy(lamp.pos); return lamp.has;
  }
  function fitLamp(f) {
    const cam = lamp.cam, c = center.set(f.x - lamp.pos.x, 0, f.z - lamp.pos.z), h = c.length(); if (h > 1e-3) c.multiplyScalar(Math.min(.8, h * .4) / h); c.x += f.x; c.y = f.y + .55; c.z += f.z;
    tmp.set(lamp.pos.x, lamp.pos.y, lamp.pos.z); const d = tmp.distanceTo(c), t = Math.min(1.75, Math.max(.5, 2.5 / d)); cam.fov = 2 * Math.atan(t) * 180 / Math.PI; cam.near = .4; cam.far = Math.min(16, lamp.pos.w + 2); cam.up.set(0, 1, 0); if (h < .05) cam.up.set(0, 0, 1);
    cam.position.copy(tmp); cam.lookAt(c); cam.matrixWorld.compose(cam.position, cam.quaternion, one); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); cam.updateProjectionMatrix();
    const a = cam.projectionMatrix.elements[10], b = cam.projectionMatrix.elements[14];      // ndc z = -a + b / dist
    lamp.next = [v4(.5 / t, .5 - .5 * a, .5 * b, 2 * t / lamp.n), new THREE.Matrix4().multiplyMatrices(bias, cam.projectionMatrix).multiply(cam.matrixWorldInverse)];
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  }

  const dyn = [], sta = [], list = []; let lastT = -1;
  const api = {
    mode: 'hybrid', stats, lampOn: true, farOn: true, every: 1, farEvery: 3, updateMatrices: true,
    res: 1024, near: { half: 7.5, ahead: 2.6 }, far: { half: 30, ahead: 17, halfDynamic: 60 },
    maps: { near, far, lamp },
    setMode(m) { if (!['hybrid', 'dynamic', 'none'].includes(m)) throw new Error('shadow mode ' + m); api.mode = m; near.age = far.age = lamp.age = 1e9; return api; },
    /** near and far moon maps n x n, lamp map n/2 (at least 256, or n when n is smaller) unless given */
    setRes(n, farN = n, lampN = Math.min(n, Math.max(256, n >> 1))) { const c = x => Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), Math.max(64, x | 0)); api.res = c(n); alloc(near, c(n)); alloc(far, c(farN)); alloc(lamp, c(lampN)); stats.res = [near.n, far.n, lamp.n]; return api; },
    setEvery(n, farN = Math.max(3, n)) { api.every = Math.max(1, n | 0); api.farEvery = Math.max(1, farN | 0); return api; },
    /** call once per frame before the main and reflection passes. focus = feet of the princess (Vector3) */
    render(focus, dt) {
      for (const k of ['draws', 'tris', 'drawsMoon', 'drawsLamp', 'trisMoon', 'trisLamp', 'drawsStatic']) stats[k] = 0;
      const on = SU.uShOn.value, now = U.uTime.value; if (dt === undefined) dt = lastT < 0 ? 0 : Math.min(.1, Math.max(0, now - lastT)); lastT = now;
      if (api.mode === 'none') { on.set(0, 0, 0, 0); return stats; }
      const full = api.mode === 'dynamic'; if (api.updateMatrices && ctx.scene.matrixWorldAutoUpdate) ctx.scene.updateMatrixWorld();   // an engine that turned auto-update off has already done it
      const wantLamp = pickLamp(focus, dt) && api.lampOn; near.age++; far.age++; lamp.age++;
      const doN = near.age >= api.every, doF = api.farOn && far.age >= api.farEvery, doL = wantLamp && lamp.age >= api.every;
      if (doN || doF || doL) {
        const rt = R.getRenderTarget(), face = R.getActiveCubeFace(), lev = R.getActiveMipmapLevel(), ac = R.autoClear, sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
        dyn.length = sta.length = 0; collect(ctx.casters, dyn, false); if (full) collect(ctx.staticCasters || [], sta, true);
        ctx.camera.getWorldDirection(fwd); fwd.y = 0; if (fwd.lengthSq() > 1e-6) fwd.normalize(); const c = new THREE.Vector3();
        if (doN) {
          fit(near, c.copy(focus).addScaledVector(fwd, api.near.ahead), api.near.half, -1.6, 3.6, full ? 75 : 30, 22); list.length = 0;
          for (const p of dyn) if (touches(near, p.userData)) list.push(p); for (const p of sta) if (touches(near, p.userData)) list.push(p);
          draw(near, list, true, 'Moon'); near.S.value.copy(near.next[0]); near.mat.value.copy(near.next[1]); rect(near, list, SU.uShNR.value);
        }
        if (doF) {
          const half = full ? api.far.halfDynamic : api.far.half; fit(far, c.copy(focus).addScaledVector(fwd, api.far.ahead * (full ? 1.3 : 1)), half, -3 - focus.y, full ? 22 : 9, half + 45, half + 25); list.length = 0;
          for (const p of dyn) if (touches(far, p.userData) && !inside(near, p.userData, .12)) list.push(p); for (const p of sta) if (touches(far, p.userData)) list.push(p);
          draw(far, list, true, 'Moon'); far.S.value.copy(far.next[0]); far.mat.value.copy(far.next[1]); rect(far, list, SU.uShFR.value);
        }
        if (doL) {
          fitLamp(focus); list.length = 0; for (const p of dyn) if (frustum.intersectsSphere(p.userData.sphere)) list.push(p); if (full) for (const p of sta) if (frustum.intersectsSphere(p.userData.sphere)) list.push(p);
          draw(lamp, list, false, 'Lamp'); SU.uShLS.value.copy(lamp.next[0]); lamp.mat.value.copy(lamp.next[1]);
        }
        scene.children = []; R.shadowMap.autoUpdate = sm; R.autoClear = ac; R.setRenderTarget(rt, face, lev);
      }
      on.set(1, api.farOn && far.live ? 1 : 0, wantLamp && lamp.live ? lamp.k : 0, full ? 1 : 0);
      stats.draws = stats.drawsMoon + stats.drawsLamp; stats.tris = stats.trisMoon + stats.trisLamp; return stats;
    },
    dispose() { for (const m of [near, far, lamp]) if (m.rt) { m.rt.depthTexture.dispose(); m.rt.dispose(); m.rt = null; m.tex.value = null; } for (const m of Object.values(mats)) m.dispose(); },
  };
  api.setRes(1024); return api;
}
