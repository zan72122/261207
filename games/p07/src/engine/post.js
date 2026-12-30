// 仕上げ。明るさを保ったまま描き、にじみ・光の筋・色の調子を最後に一度だけ付ける
import * as T from 'three';
import { U } from './common.js';
const QV = `precision highp float; out vec2 vU; void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vU = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const pass = (f, u) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: QV, fragmentShader: `precision highp float; in vec2 vU; layout(location=0) out vec4 oC; ${f}`, uniforms: u, depthTest: false, depthWrite: false });
export class Post {
  constructor(r) {
    this.r = r; this.scene = new T.Scene(); this.cam = new T.Camera(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); g.setDrawRange(0, 3); this.q = new T.Mesh(g); this.q.frustumCulled = false; this.scene.add(this.q); this.lv = 5; this.d = []; this.u = [];
    this.down = pass(`uniform sampler2D tA; uniform vec2 uP; uniform float uK; vec3 s(float x, float y){ vec3 c = min(texture(tA, vU + uP * vec2(x, y)).rgb, vec3(14.)); return c; }
      void main(){ vec3 a = s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.); vec3 b = s(-2., 0.) + s(2., 0.) + s(0., -2.) + s(0., 2.); vec3 c = a * .1875 + b * .0625; if (uK > 0.){ float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uK, uK * 2.6, l) ; } oC = vec4(c, 1.); }`, { tA: { value: null }, uP: { value: new T.Vector2() }, uK: { value: 0 } });
    this.up = pass(`uniform sampler2D tA, tB; uniform vec2 uP; uniform float uM; vec3 s(float x, float y){ return texture(tA, vU + uP * vec2(x, y)).rgb; } void main(){ vec3 c = (s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) * .0625 + (s(-1., 0.) + s(1., 0.) + s(0., -1.) + s(0., 1.)) * .125 + s(0., 0.) * .25; oC = vec4(texture(tB, vU).rgb + c * uM, 1.); }`, { tA: { value: null }, tB: { value: null }, uP: { value: new T.Vector2() }, uM: { value: 1 } });
    this.rays = pass(`uniform sampler2D tA; uniform vec2 uS; uniform float uA; void main(){ vec2 d = (uS - vU) / 14.; vec2 p = vU + d * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); float s = 0.; vec3 c = vec3(0.); for (int i = 0; i < 14; i++){ c += min(texture(tA, p).rgb, vec3(6.)) * (1. - float(i) * .035); p += d; } oC = vec4(c / 14. * uA, 1.); }`, { tA: { value: null }, uS: { value: new T.Vector2() }, uA: { value: 0 } });
    this.fin = pass(`uniform sampler2D tH, tB, tR; uniform float uE, uB, uT, uW, uR; uniform vec3 uL, uH; uniform vec2 uA;
      const mat3 I = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
      const mat3 O = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
      vec3 agx(vec3 c){ c = I * c; c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 x2 = c * c, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232; }
      float h(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      void main(){ vec3 c = texture(tH, vU).rgb; c += texture(tB, vU).rgb * uB; c += texture(tR, vU).rgb * uR; vec2 q = (vU - .5) * uA; c *= 1. - .26 * smoothstep(.25, 1.1, dot(q, q) * 1.6); c = agx(c * uE);
        float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.34)) * 1.16; l = dot(c, vec3(.2126, .7152, .0722)); c = max(l + (c - l) * 1.36, 0.); c = mix(c * mix(uL, vec3(1.), smoothstep(0., .5, l)), c * uH, smoothstep(.45, 1., l)); c = O * c; c = clamp(c, 0., 1.); 
        c = mix(vec3(.985, .97, .94), c, uW); oC = vec4(c + (h(gl_FragCoord.xy) - .5) / 255., 1.); }`, { tH: { value: null }, tB: { value: null }, tR: { value: null }, uE: { value: 1 }, uB: { value: .055 }, uT: { value: 0 }, uW: { value: 1 }, uR: { value: 0 }, uL: { value: new T.Vector3(.965, .985, 1.05) }, uH: { value: new T.Vector3(1.02, 1.0, .97) }, uA: { value: new T.Vector2(1, 1) } });
  }
  size(w, h, samples = 4) {
    if (this.w === w && this.h === h && this.ms === samples) return; this.w = w; this.h = h; this.ms = samples; this.hdr?.dispose(); this.d.concat(this.u, this.ry || []).forEach(t => t.dispose()); const o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false };
    this.hdr = new T.WebGLRenderTarget(w, h, { ...o, samples, depthBuffer: true }); this.d = []; this.u = []; let a = w, b = h; for (let i = 0; i < this.lv; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.d.push(new T.WebGLRenderTarget(a, b, { ...o, depthBuffer: false })); this.u.push(new T.WebGLRenderTarget(a, b, { ...o, depthBuffer: false })); } this.ry = new T.WebGLRenderTarget(this.d[1].width, this.d[1].height, { ...o, depthBuffer: false });
    this.fin.uniforms.uA.value.set(Math.min(1.35, w / h), 1);
  }
  draw(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.scene, this.cam); }
  finish(o) {
    const { d, u, down, up } = this; let src = this.hdr; for (let i = 0; i < this.lv; i++) { down.uniforms.tA.value = src.texture; down.uniforms.uP.value.set(1 / src.width, 1 / src.height); down.uniforms.uK.value = i === 0 ? .9 : 0; this.draw(down, d[i]); src = d[i]; }
    for (let i = this.lv - 2; i >= 0; i--) { const a = i === this.lv - 2 ? d[this.lv - 1] : u[i + 1]; up.uniforms.tA.value = a.texture; up.uniforms.tB.value = d[i].texture; up.uniforms.uP.value.set(1 / a.width, 1 / a.height); up.uniforms.uM.value = 1.0; this.draw(up, u[i]); }
    if (o.rays > .01) { this.rays.uniforms.tA.value = d[1].texture; this.rays.uniforms.uS.value.set(o.sx, o.sy); this.rays.uniforms.uA.value = 1; this.draw(this.rays, this.ry); }
    const f = this.fin.uniforms; f.tH.value = this.hdr.texture; f.tB.value = u[0].texture; f.tR.value = this.ry.texture; f.uR.value = o.rays; f.uE.value = o.exp; f.uB.value = (o.bloom ?? .042) * U.uBloomG.value; f.uW.value = 1 - (o.white || 0); this.draw(this.fin, null);
  }
}
export class Shadows {
  constructor(r) {
    this.r = r; const mk = n => { const t = new T.WebGLRenderTarget(n, n, { format: T.RedFormat, type: T.UnsignedByteType, depthBuffer: true }); t.depthTexture = new T.DepthTexture(n, n, T.UnsignedIntType); t.depthTexture.compareFunction = T.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = T.LinearFilter; return t; };
    this.n = mk(2048); this.w = mk(2048); this.cn = new T.OrthographicCamera(-1, 1, 1, -1, .1, 200); this.cw = new T.OrthographicCamera(-1, 1, 1, -1, .1, 400); this.cn.layers.set(1); this.cw.layers.set(2); U.uShN.value = this.n.depthTexture; U.uShW.value = this.w.depthTexture; this.R = 15; this.bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  }
  fit(cam, c, R, n, D) { const s = U.uSun.value, up = new T.Vector3(0, 1, 0), z = s.clone(), x = up.clone().cross(z).normalize(), y = z.clone().cross(x), t = 2 * R / n; let a = Math.round(c.dot(x) / t) * t, b = Math.round(c.dot(y) / t) * t, d = c.dot(z); const p = new T.Vector3().addScaledVector(x, a).addScaledVector(y, b).addScaledVector(z, d); cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R; cam.near = 0; cam.far = 2 * D; cam.up.copy(up); cam.position.copy(p).addScaledVector(s, D); cam.lookAt(p); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); }
  render(scene, casters, c, wide) {
    for (const e of casters) { e.mesh.material = e.depth; if (e.dg) e.mesh.geometry = e.dg; } const r = this.r; r.autoClear = true;
    const one = (cam, rt, M, bo) => { r.setRenderTarget(rt); r.clear(true, true, false); r.render(scene, cam); M.multiplyMatrices(this.bias, cam.projectionMatrix).multiply(cam.matrixWorldInverse); M.elements[14] -= bo; };
    this.fit(this.cn, c, this.R, 2048, 60); one(this.cn, this.n, U.uMN.value, .00025); if (wide) { this.fit(this.cw, new T.Vector3(0, 4, 0), 76, 2048, 130); one(this.cw, this.w, U.uMW.value, .0006); }
    for (const e of casters) { e.mesh.material = e.mat; if (e.dg) e.mesh.geometry = e.g; }
  }
}
