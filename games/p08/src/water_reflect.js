// Planar mirror of the scene in y=0. Cheap because: only the part of the screen that shows open water is rendered (cropped frustum), tiny objects are skipped,
// it runs every n-th frame (the lookup uses the matrix of the frame it was drawn in, so a stale picture is still in the right place), and it is skipped when no water is on screen.
import * as THREE from 'three';
const v3 = () => new THREE.Vector3();
export const isWater = (x, z) => z > 6 || (x > -5 && x < -1 && z > -16) || ((x < -38 || x > 35) && z > -70);
const hidden = (cx, cy, cz, x, z) => { if (cz >= 6 || cy <= 1.2 || z <= 6) return false; const k = (6 - cz) / (z - cz), xe = cx + (x - cx) * k; return xe > -38 && xe < 35 && !(xe > -5 && xe < -1) && cy * (1 - k) < 1.2; };   // behind the edge of the quay
export function createMirror(ctx) {
  const { renderer } = ctx, HF = THREE.HalfFloatType, stats = { draws: 0, tris: 0, skipped: 0, crop: 1 };
  const mk = (w, h, o) => { const t = new THREE.WebGLRenderTarget(w, h, { type: HF, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o }); t.texture.wrapS = t.texture.wrapT = THREE.ClampToEdgeWrapping; return t; };
  const vc = new THREE.PerspectiveCamera(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), plane = new THREE.Plane(), cp = new THREE.Vector4(), q = new THREE.Vector4(), p = v3(), f = v3(), u = v3(), sph = new THREE.Sphere(), fr = new THREE.Frustum();
  let rt, a, b, every = 2, n = 0, valid = false, k = 1; const rect = [-1, -1, 1, 1], lastRect = [0, 0, 0, 0], hid = [];
  const uni = { tA: { value: null }, tD: { value: null }, tF: { value: null }, uPV: { value: new THREE.Matrix4() }, uInv: { value: I }, uCam: { value: v3() }, uStep: { value: 0 }, uFirst: { value: 1 } };
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: uni,
    vertexShader: 'in vec3 position; out vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    // vertical streaks. pass 1 also turns depth into "metres from the water point to the mirrored thing" (alpha), which keeps reflections attached to walls and piles.
    fragmentShader: `precision highp float; precision highp sampler2D; in vec2 vU; layout(location=0) out vec4 o; layout(location=1) out vec4 o2; uniform sampler2D tA,tD,tF; uniform mat4 uInv,uPV; uniform vec3 uCam; uniform float uStep,uFirst;
// x = metres from the water point to the thing, y = picture height of the thing's foot on the water: water beyond the foot cannot mirror it
vec2 geo(vec2 u){ vec2 t=1.3/vec2(textureSize(tD,0)); float z=min(texture(tD,u).r,min(min(texture(tD,u+t).r,texture(tD,u-t).r),min(texture(tD,u+vec2(t.x,-t.y)).r,texture(tD,u+vec2(-t.x,t.y)).r)));   // nearest of five: soft edges belong to the thing in front
  if(z>.99999) return vec2(160.,2.); vec4 X=uInv*vec4(vec3(u,z)*2.-1.,1.); vec3 P=X.xyz/X.w; vec4 f=uPV*vec4(P.x,0.,P.z,1.); return vec2(min(distance(P,uCam)*clamp(P.y/(P.y-uCam.y),0.,1.),160.),f.w>.1?clamp(f.y/f.w*.5+.5,-1.,2.):-1.); }
vec4 okv(vec4 c){ uvec4 b=floatBitsToUint(c)&0x7fffffffu; return vec4(b.x<0x447a0000u?c.x:0.,b.y<0x447a0000u?c.y:0.,b.z<0x447a0000u?c.z:0.,b.w<0x447a0000u?c.w:0.); }   // a broken or endless value (above 1000) in the mirror picture must not spread down the water
void main(){ vec4 s=vec4(0); float w=0.,l2=0.,f2=0.; for(int i=-4;i<=4;i++){ float x=float(i), g=uFirst>.5?exp(-x*x*.14):exp(-abs(x)*.42); vec2 u=vec2(vU.x,vU.y+x*uStep); if(u.y<0.||u.y>1.) g*=.35; vec4 c0=texture(tA,u), c=okv(c0); if(c!=c0) g*=1e-4; float ft;
  if(uFirst>.5){ vec2 q=geo(u); float l=dot(c.rgb,vec3(.3,.5,.2)); c.rgb*=min(1.,9./max(l,1e-3)); c.a=q.x; ft=q.y; } else ft=texture(tF,u).r;
  float k=dot(c.rgb,vec3(.3,.5,.2)); k=(k*k+1e-4)*g; l2+=k; f2+=ft*k;
  g*=smoothstep(-.016,.006,ft-vU.y)+.0005; s+=c*g; w+=g; } o=s/w; if(uFirst<.5) o.a=f2/max(l2,1e-6);   o2=vec4(f2/max(l2,1e-6),0.,0.,1.); }` }));
  quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad); qs.matrixWorldAutoUpdate = false; const qc = new THREE.Camera();
  const size = (w, h, smp) => { rt?.depthTexture?.dispose(); rt?.dispose(); a?.dispose(); b?.dispose(); const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; rt = mk(w, h, { depthBuffer: true, depthTexture: d, samples: smp }); a = mk(w >> 1, h >> 1, { count: 2 }); for (const t of a.textures) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; b = mk(w >> 1, h >> 2); valid = false; out.sharp.value = rt.texture; out.streakA.value = a.textures[0]; out.foot.value = a.textures[1]; out.streakB.value = b.texture; };
  const out = { foot: { value: null }, sharp: { value: null }, streakA: { value: null }, streakB: { value: null }, mat: { value: new THREE.Matrix4() } };
  // which part of the screen shows water? 15 x 13 rays against the harbour outline
  function visible(cam) {
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9; const e = cam.matrixWorld.elements, cx = e[12], cy = Math.max(e[13], .05), cz = e[14], t = Math.tan(cam.fov * Math.PI / 360) / cam.zoom, tx = t * cam.aspect, NX = 14, NY = 16;
    const hit = (nx, ny) => { if (nx < x0) x0 = nx; if (nx > x1) x1 = nx; if (ny < y0) y0 = ny; if (ny > y1) y1 = ny; };
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const nx = i / NX * 2 - 1, ny = j / NY * 2 - 1, a = nx * tx, b = ny * t, dx = e[0] * a + e[4] * b - e[8], dy = e[1] * a + e[5] * b - e[9], dz = e[2] * a + e[6] * b - e[10]; if (dy > -.002) continue; const s = -cy / dy, x = cx + dx * s, z = cz + dz * s; if (isWater(x, z) && !hidden(cx, cy, cz, x, z)) hit(nx, ny); }
    if (x1 < x0) return null; const gx = 2 / NX, gy = 2.4 / NY, qz = (v, s) => Math[s < 0 ? 'floor' : 'ceil'](v * 8) / 8;     // one cell of margin, snapped so the texel grid does not crawl
    rect[0] = Math.max(-1.06, qz(x0 - gx, -1)); rect[1] = Math.max(-1.06, qz(y0 - gy, -1)); rect[2] = Math.min(1.06, qz(x1 + gx, 1)); rect[3] = Math.min(1.25, qz(y1 + gy, 1)); return rect;
  }
  function mirrorCamera(cam) {
    const e = cam.matrixWorld.elements; p.set(e[12], -Math.max(e[13], .05), e[14]); u.set(e[4], -e[5], e[6]).normalize(); f.set(-e[8], e[9], -e[10]).add(p);
    vc.position.copy(p); vc.up.copy(u); vc.lookAt(f); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(true); vc.projectionMatrix.copy(cam.projectionMatrix);
    const P = vc.projectionMatrix.elements, [x0, y0, x1, y1] = rect, sx = 2 / (x1 - x0), sy = 2 / (y1 - y0), ox = (x1 + x0) / (x1 - x0), oy = -(y1 + y0) / (y1 - y0);    // the mirror image is flipped in x, so is the crop
    P[0] *= sx; P[8] = P[8] * sx - ox; P[5] *= sy; P[9] = P[9] * sy - oy; k = sy; fr.setFromProjectionMatrix(M.multiplyMatrices(vc.projectionMatrix, vc.matrixWorldInverse));
    plane.normal.set(0, 1, 0); plane.constant = .015; plane.applyMatrix4(vc.matrixWorldInverse); cp.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);      // oblique near plane = the water
    q.set((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
  }
  const pix = () => vc.projectionMatrix.elements[5] * rt.height * .5;
  function cull(o, px) {
    if (!o.visible) return; if (o.userData.noReflect) { hid.push(o); o.visible = false; return; }
    if ((o.isMesh || o.isPoints) && o.geometry && o.frustumCulled && !o.children.length) { sph.copy(o.boundingSphere || g0(o.geometry)).applyMatrix4(o.matrixWorld); if (sph.radius * px < sph.center.distanceTo(p) * 1.3 || sph.center.y + sph.radius < 0) { hid.push(o); o.visible = false; stats.skipped++; return; } }
    for (const c of o.children) cull(c, px);
  }
  const g0 = g => { if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere; };
  const V = new THREE.Vector4();
  function render(scene, cam, U) {
    stats.draws = stats.tris = stats.skipped = 0; const r = visible(cam); stats.crop = r ? (r[2] - r[0]) * (r[3] - r[1]) / 4 : 0; if (!r) return false; n++;
    let same = valid; for (let i = 0; i < 4; i++) { const out_ = i < 2 ? r[i] < lastRect[i] - .26 : r[i] > lastRect[i] + .26; if (out_) same = false; }
    if (same && every > 1 && n % every) return true;                     // the last picture still covers what we need
    for (let i = 0; i < 4; i++) lastRect[i] = rect[i]; mirrorCamera(cam); hid.length = 0; cull(scene, pix());
    const info = renderer.info.render, was = renderer.info.autoReset, prt = renderer.getRenderTarget(), ac = renderer.autoClear, xr = renderer.xr.enabled, bg = scene.background; renderer.info.autoReset = false; const c0 = info.calls, t0 = info.triangles;
    U.uClipY.value = -.05; renderer.xr.enabled = false; renderer.autoClear = true; renderer.setRenderTarget(rt); renderer.render(scene, vc); U.uClipY.value = -1e4; for (const o of hid) o.visible = true;
    I.multiplyMatrices(vc.projectionMatrix, vc.matrixWorldInverse); out.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(I); uni.uPV.value.copy(I); I.invert(); uni.uCam.value.copy(vc.position);
    const deg = .5 * vc.projectionMatrix.elements[5] * Math.PI / 180;    // texture v per degree near the middle
    uni.tF.value = null; uni.tA.value = rt.texture; uni.tD.value = rt.depthTexture; uni.uFirst.value = 1; uni.uStep.value = .30 * deg; renderer.setRenderTarget(a); renderer.render(qs, qc);
    uni.tA.value = a.textures[0]; uni.tF.value = a.textures[1]; uni.tD.value = null; uni.uFirst.value = 0; uni.uStep.value = 1.35 * deg; renderer.setRenderTarget(b); renderer.render(qs, qc);
    renderer.setRenderTarget(prt); renderer.autoClear = ac; renderer.xr.enabled = xr; stats.draws = info.calls - c0; stats.tris = info.triangles - t0; if (was) { renderer.info.autoReset = true; } valid = true; return true;
  }
  return { out, render, size, stats, set every(v) { every = v; }, get every() { return every; }, get rt() { return rt; }, get a() { return a; }, get b() { return b; }, invalidate() { valid = false; } };
}
