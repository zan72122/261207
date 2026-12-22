// 粒子・ちょうちょ・後処理（ブルームと色調整）
import { InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh, ShaderMaterial, CanvasTexture, DynamicDrawUsage, Group, MeshStandardMaterial, Shape, ShapeGeometry, DoubleSide, CapsuleGeometry, WebGLRenderTarget, HalfFloatType, UnsignedByteType, LinearFilter, OrthographicCamera, Scene, PlaneGeometry, Vector2, Color, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AddEquation, Quaternion, Vector3 } from 'three';
export const T = { puff: 0, spark: 1, heart: 2, note: 3, petal: 4, snow: 5, bubble: 6, drop: 7, dot: 8, star: 9, ring: 10, feather: 11, glow: 12, leaf: 13 };
function atlas() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S * 4; const g = c.getContext('2d'); const at = (i, f) => { g.save(); g.translate((i % 4) * S + S / 2, Math.floor(i / 4) * S + S / 2); g.beginPath(); g.rect(-S / 2 + 1, -S / 2 + 1, S - 2, S - 2); g.clip(); g.beginPath(); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round'; f(); g.restore(); };
  const rad = (r, st) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); st.forEach(([p, a]) => q.addColorStop(p, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.fillRect(-64, -64, 128, 128); };
  at(0, () => { for (const [x, y, r, a] of [[0, 4, 40, 0.55], [-18, 8, 26, 0.4], [18, 6, 28, 0.4], [4, -16, 28, 0.45]]) { g.save(); g.translate(x, y); rad(r, [[0, a], [0.5, a * 0.6], [1, 0]]); g.restore(); } });
  at(1, () => { rad(20, [[0, 1], [0.4, 0.5], [1, 0]]); g.fillStyle = '#fff'; for (let k = 0; k < 2; k++) { g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(0, -58); g.quadraticCurveTo(3, -3, 14, 0); g.quadraticCurveTo(3, 3, 0, 58); g.quadraticCurveTo(-3, 3, -14, 0); g.quadraticCurveTo(-3, -3, 0, -58); g.fill(); } });
  at(2, () => { g.moveTo(0, 46); g.bezierCurveTo(-66, 4, -44, -50, -16, -42); g.bezierCurveTo(-4, -39, 0, -26, 0, -22); g.bezierCurveTo(0, -26, 4, -39, 16, -42); g.bezierCurveTo(44, -50, 66, 4, 0, 46); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; });
  at(3, () => { g.ellipse(-20, 30, 17, 13, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(28, 20, 17, 13, -0.4, 0, 7); g.fill(); g.lineWidth = 8; g.beginPath(); g.moveTo(-6, 28); g.lineTo(-6, -36); g.lineTo(42, -46); g.lineTo(42, 18); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(-6, -34); g.lineTo(42, -44); g.stroke(); });
  at(4, () => { g.moveTo(0, 46); g.bezierCurveTo(-50, 10, -34, -46, -4, -44); g.quadraticCurveTo(0, -36, 4, -44); g.bezierCurveTo(34, -46, 50, 10, 0, 46); g.fill(); });
  at(5, () => { g.lineWidth = 7; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -50); g.moveTo(-13, -44); g.lineTo(0, -30); g.lineTo(13, -44); g.stroke(); } });
  at(6, () => { const q = g.createRadialGradient(0, 0, 30, 0, 0, 52); q.addColorStop(0, 'rgba(255,255,255,.05)'); q.addColorStop(0.75, 'rgba(255,255,255,.25)'); q.addColorStop(0.93, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.arc(0, 0, 54, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-20, -22, 11, 7, -0.8, 0, 7); g.fill(); });
  at(7, () => { g.arc(0, 0, 44, 0, 7); g.fill(); }); at(8, () => rad(56, [[0, 1], [0.3, 0.8], [1, 0]]));
  at(9, () => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 52, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineWidth = 9; g.fill(); g.stroke(); });
  at(10, () => { g.lineWidth = 8; g.arc(0, 0, 50, 0, 7); g.stroke(); }); at(11, () => { g.moveTo(-6, 54); g.quadraticCurveTo(-44, 0, 8, -54); g.quadraticCurveTo(36, 6, -6, 54); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 4; g.beginPath(); g.moveTo(-4, 40); g.quadraticCurveTo(-8, 0, 8, -44); g.stroke(); });
  at(12, () => rad(64, [[0, 1], [0.12, 0.6], [0.35, 0.18], [1, 0]])); at(13, () => { g.moveTo(0, 50); g.quadraticCurveTo(-44, 0, 0, -50); g.quadraticCurveTo(44, 0, 0, 50); g.fill(); });
  const t = new CanvasTexture(c); t.minFilter = LinearFilter; t.generateMipmaps = false; return t;
}
export class Particles {
  constructor(max = 900) {
    this.max = max; this.p = []; this.free = []; const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new Float32Array(max * 4); this.b = new Float32Array(max * 4); this.c = new Float32Array(max * 4); for (const [n, x] of [['iP', this.a], ['iC', this.b], ['iK', this.c]]) { const q = new InstancedBufferAttribute(x, 4); q.setUsage(DynamicDrawUsage); g.setAttribute(n, q); } g.instanceCount = 0; this.g = g;
    this.mesh = new Mesh(g, new ShaderMaterial({ uniforms: { m: { value: atlas() } }, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 iP,iC,iK; varying vec2 vU; varying vec4 vC; varying float vA; void main(){ vec4 mv=viewMatrix*vec4(iP.xyz,1.); float c=cos(iK.x),s=sin(iK.x); vec2 q=position.xy; q=vec2(c*q.x-s*q.y,s*q.x+c*q.y); q.x*=iK.w; mv.xy+=q*iP.w; gl_Position=projectionMatrix*mv; float t=iK.y; vU=(vec2(mod(t,4.),3.-floor(t/4.))+vec2(position.x,position.y)*.49+.5)/4.; vC=iC; vA=iK.z; }`,
      fragmentShader: `uniform sampler2D m; varying vec2 vU; varying vec4 vC; varying float vA; void main(){ float a=texture2D(m,vU).a*vC.a; gl_FragColor=vec4(vC.rgb*a,a*(1.-vA)); }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
  // add: 1=光として足す 0=ふつうに重ねる
  emit(o) { if (this.p.length >= this.max) return; this.p.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0.6, s: 0.05, s1: null, life: 1, t: 0, type: T.dot, r: Math.random() * 6.28, vr: 0, c: [1, 1, 1], a: 1, add: 0, sway: 0, flip: 0, ...o }); }
  update(dt) {
    const P = this.p; let n = 0; for (let i = 0; i < P.length; i++) { const p = P[i]; p.t += dt; if (p.t >= p.life || (p.floor !== undefined && p.y < p.floor)) { if (p.end) p.end(p); continue; } const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; p.x += (p.vx + Math.sin(p.t * 2.3 + p.r) * p.sway) * dt; p.y += p.vy * dt; p.z += (p.vz + Math.cos(p.t * 1.9 + p.r) * p.sway) * dt; p.r += p.vr * dt; P[n] = p; const k = p.t / p.life, e = Math.min(1, p.t * 7) * Math.min(1, (1 - k) * 3), s = p.s1 === null ? p.s : p.s + (p.s1 - p.s) * k, j = n * 4;
      this.a[j] = p.x; this.a[j + 1] = p.y; this.a[j + 2] = p.z; this.a[j + 3] = s; this.b[j] = p.c[0]; this.b[j + 1] = p.c[1]; this.b[j + 2] = p.c[2]; this.b[j + 3] = p.a * e; this.c[j] = p.r; this.c[j + 1] = p.type; this.c[j + 2] = p.add; this.c[j + 3] = p.flip ? Math.cos(p.t * p.flip) : 1; n++; }
    P.length = n; this.g.instanceCount = n; for (const k of ['iP', 'iC', 'iK']) this.g.attributes[k].needsUpdate = true;
  }
}
export class Butterflies {
  constructor(n) {
    const s = new Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.2, 0.75, 1.1, 1.0, 1.0, 0.42); s.bezierCurveTo(0.95, 0.12, 0.5, 0.02, 0.35, 0); s.bezierCurveTo(0.8, -0.1, 0.85, -0.6, 0.5, -0.72); s.bezierCurveTo(0.2, -0.75, 0.02, -0.3, 0, 0); const g = new ShapeGeometry(s, 8); g.rotateX(-Math.PI / 2); const b = new CapsuleGeometry(0.055, 0.6, 4, 8); b.rotateX(Math.PI / 2); const bm = new MeshStandardMaterial({ color: 0x4a3560, roughness: 0.8 });
    this.g = new Group(); this.b = ['#ff9ec7', '#ffd166', '#8fd3ff', '#c5a3ff', '#9ef0c0', '#ffab91', '#fff1b0'].slice(0, n).map((c, i) => { const m = new MeshStandardMaterial({ color: c, side: DoubleSide, roughness: 0.6, emissive: c, emissiveIntensity: 0.25 }), o = new Group(), l = new Mesh(g, m), r = new Mesh(g, m); r.scale.x = -1; o.add(l, r, new Mesh(b, bm)); o.scale.setScalar(0.085); this.g.add(o); return { o, l, r, m, p: new Vector3(-2 + i * 0.7, 2.2, -1), v: new Vector3(), T: new Vector3(), t: 0, s: i * 1.7, land: 0 }; });
  }
  update(dt, t, pick, glow) { for (const b of this.b) { b.t -= dt; if (b.t < 0) { b.t = 2.5 + Math.random() * 4; b.tg = pick(b); } const T = b.tg; if (T && T.get) T.get(b.T, b); b.T.y += Math.sin(t * 1.3 + b.s) * 0.004; const d = b.T.clone().sub(b.p), l = d.length(); b.v.addScaledVector(d.normalize(), dt * Math.min(3, l * 3)); b.v.x += Math.sin(t * 2.1 + b.s) * dt * 1.4; b.v.y += Math.sin(t * 3.7 + b.s * 2) * dt * 2.0; b.v.multiplyScalar(Math.exp(-dt * 1.7)); b.p.addScaledVector(b.v, dt); b.p.y = Math.max(0.12, b.p.y); b.o.position.copy(b.p); b.o.rotation.y = Math.atan2(b.v.x, b.v.z) + Math.PI; b.o.rotation.x = 0.35; const f = Math.sin(t * (l < 0.25 ? 6 : 15) + b.s) * 0.75 + 0.35; b.l.rotation.z = f; b.r.rotation.z = -f; b.m.emissiveIntensity = 0.22 + glow; } }
}
// ---- 後処理 ----
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Post {
  constructor(r) {
    this.r = r; this.cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new Mesh(new PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new Scene(); this.s.add(this.q); const o = { depthBuffer: false, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter };
    this.rt = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 }); this.L = Array.from({ length: 6 }, () => new WebGLRenderTarget(4, 4, o)); this.U = Array.from({ length: 5 }, () => new WebGLRenderTarget(4, 4, o));
    const M = (f, u) => new ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v; uniform sampler2D a; uniform vec2 px;\n' + f, uniforms: { a: { value: null }, px: { value: new Vector2() }, ...u }, depthTest: false, depthWrite: false });
    this.mb = M('void main(){ vec3 c=min(texture2D(a,v+px*vec2(-.5,-.5)).rgb,12.)+min(texture2D(a,v+px*vec2(.5,-.5)).rgb,12.)+min(texture2D(a,v+px*vec2(-.5,.5)).rgb,12.)+min(texture2D(a,v+px*vec2(.5,.5)).rgb,12.); c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.0,2.2,l)*.8,1.); }');
    this.md = M('void main(){ vec3 c=texture2D(a,v).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=texture2D(a,v+o*px).rgb; } gl_FragColor=vec4(c/8.,1.); }');
    this.mu = M('uniform sampler2D b; uniform float w; void main(){ vec3 c=vec3(0.); c+=texture2D(a,v+vec2(-px.x*2.,0.)).rgb+texture2D(a,v+vec2(px.x*2.,0.)).rgb+texture2D(a,v+vec2(0.,px.y*2.)).rgb+texture2D(a,v-vec2(0.,px.y*2.)).rgb; c+=2.*(texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+vec2(px.x,-px.y)).rgb+texture2D(a,v+vec2(-px.x,px.y)).rgb); gl_FragColor=vec4(c/12.*w+texture2D(b,v).rgb,1.); }', { b: { value: null }, w: { value: 1 } });
    this.mc = M(`uniform sampler2D b; uniform float bl,ex,night,t; 
      vec3 aces(vec3 x){ x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x; vec3 p=x*(x+.0245786)-.000090537,q=x*(.983729*x+.432951)+.238081; x=p/q; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.); }
      void main(){ vec3 c=texture2D(a,v).rgb+texture2D(b,v).rgb*bl; vec2 q=v-.5; c*=mix(1.,.72,smoothstep(.35,.85,length(q*vec2(1.15,1.))));
        c*=mix(vec3(1.),vec3(.86,.93,1.14),night); c=c*ex; vec3 m=aces(c); float l=dot(m,vec3(.3,.6,.1)); m=max(mix(vec3(l),m,1.32),0.); m=m*m*(3.-2.*m)*.28+m*.72;
        m=pow(clamp(m,0.,1.),vec3(1./2.2)); m+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; gl_FragColor=vec4(m,1.); }`, { b: { value: null }, bl: { value: 0.5 }, ex: { value: 1.0 }, night: { value: 0 }, t: { value: 0 } });
  }
  // 端末が高精度の描画先を扱えないときは、質を1段ずつ下げる
  check() { const r = this.r, gl = r.getContext(); for (const [type, n] of [[HalfFloatType, 4], [HalfFloatType, 0], [UnsignedByteType, 4], [UnsignedByteType, 0]]) { if (this.rt.texture.type !== type || this.rt.samples !== n) { this.rt.dispose(); this.rt = new WebGLRenderTarget(this.rt.width, this.rt.height, { type, samples: n }); if (type === UnsignedByteType) for (const t of [...this.L, ...this.U]) { t.dispose(); t.texture.type = type; } } r.setRenderTarget(this.rt); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; r.setRenderTarget(null); if (ok) return; } }
  size(w, h) { this.rt.setSize(w, h); let a = w, b = h; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.L[i].setSize(a, b); if (i < 5) this.U[i].setSize(a, b); } }
  pass(m, dst) { this.q.material = m; this.r.setRenderTarget(dst); this.r.render(this.s, this.cam); }
  render(scene, cam) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); let src = this.rt;
    for (let i = 0; i < 6; i++) { const m = i ? this.md : this.mb; m.uniforms.a.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); this.pass(m, this.L[i]); src = this.L[i]; }
    for (let i = 4; i >= 0; i--) { const m = this.mu; m.uniforms.a.value = src.texture; m.uniforms.b.value = this.L[i].texture; m.uniforms.px.value.set(0.5 / src.width, 0.5 / src.height); m.uniforms.w.value = 0.85; this.pass(m, this.U[i]); src = this.U[i]; }
    this.mc.uniforms.a.value = this.rt.texture; this.mc.uniforms.b.value = src.texture; this.pass(this.mc, null);
  }
}
