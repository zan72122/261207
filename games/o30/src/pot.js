// なべの中身。本物の流体計算で色が渦を巻き、とろみが動きをおそくする。
import { Mesh, MeshStandardMaterial, BufferGeometry, BufferAttribute, DataTexture, RGBAFormat, LinearFilter, InstancedMesh, SphereGeometry, Matrix4, Vector4, Color, Group, DoubleSide } from 'three';
import { NOISE, G } from './shader.js';
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const N = 72, R = 0.765;

export class Fluid {
  constructor() {
    const n = N * N; for (const k of ['u', 'v', 'L', 'A', 'B', 't0', 't1', 't2', 'p', 'dv', 'h', 'hv', 'm']) this[k] = new Float32Array(n);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) this.m[i + j * N] = Math.hypot(this.X(i), this.X(j)) < 1.0 ? 1 : 0;
    this.spin = 0.5;
  }
  X(i) { return ((i + 0.5) / N) * 2.08 - 1.04; }
  I(x) { return ((x + 1.04) / 2.08) * N - 0.5; }
  fill(l) { this.L.fill(l[0]); this.A.fill(l[1]); this.B.fill(l[2]); }
  each(x, y, r, f) { const ci = this.I(x), cj = this.I(y), q = Math.ceil((r / 2.08) * N * 2) + 1; for (let j = Math.max(1, (cj - q) | 0); j < Math.min(N - 1, cj + q); j++) for (let i = Math.max(1, (ci - q) | 0); i < Math.min(N - 1, ci + q); i++) { const k = i + j * N; if (!this.m[k]) continue; const d = Math.hypot(this.X(i) - x, this.X(j) - y) / r; const w = Math.exp(-d * d * 2); if (w > 0.01) f(k, w, i, j); } }
  dye(x, y, r, l, a = 1) { this.each(x, y, r, (k, w) => { w = Math.min(1, w * 1.7) * a; this.L[k] += (l[0] - this.L[k]) * w; this.A[k] += (l[1] - this.A[k]) * w; this.B[k] += (l[2] - this.B[k]) * w; }); }
  force(x, y, r, fx, fy) { this.each(x, y, r, (k, w) => { this.u[k] += fx * w; this.v[k] += fy * w; }); }
  burst(x, y, r, a) { this.each(x, y, r, (k, w, i, j) => { const dx = this.X(i) - x, dy = this.X(j) - y, d = Math.hypot(dx, dy) || 1; this.u[k] += (dx / d) * a * w; this.v[k] += (dy / d) * a * w; }); }
  dent(x, y, r, a) { this.each(x, y, r, (k, w) => { this.hv[k] += a * w; }); }
  bil(f, x, y) { x = clamp(x, 0, N - 1.001); y = clamp(y, 0, N - 1.001); const i = x | 0, j = y | 0, a = x - i, b = y - j, k = i + j * N; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + N] * (1 - a) + f[k + N + 1] * a) * b; }
  at(x, y) { const i = this.I(x), j = this.I(y); return [this.bil(this.L, i, j), this.bil(this.A, i, j), this.bil(this.B, i, j)]; }
  step(dt, D, target, mixK) {
    const { u, v, m, p, dv, t0, t1, t2, L, A, B, h, hv } = this, vis = Math.min(1.2, D.visc), s = (N / 2.08) * dt;
    const drag = Math.exp(-dt * (0.55 + vis * 3.4)), sw = this.spin * (1 - 0.5 * Math.min(1, vis)) * dt * (0.8 + vis * 2.6);
    let en = 0;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = i + j * N; if (!m[k]) { u[k] = v[k] = 0; continue; } const x = this.X(i), y = this.X(j); u[k] = u[k] * drag - y * sw; v[k] = v[k] * drag + x * sw; en += u[k] * u[k] + v[k] * v[k]; }
    this.energy = en / (N * N);
    // 移流
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = i + j * N; if (!m[k]) continue; const x = i - u[k] * s, y = j - v[k] * s; t0[k] = this.bil(u, x, y); t1[k] = this.bil(v, x, y); }
    this.u = t0; this.t0 = u; this.v = t1; this.t1 = v; const U = this.u, V = this.v;
    // 圧力（水はつぶれない）
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = i + j * N; dv[k] = m[k] ? 0.5 * (U[k + 1] - U[k - 1] + V[k + N] - V[k - N]) : 0; }
    for (let q = 0; q < 14; q++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = i + j * N; if (!m[k]) continue; const c = p[k], l = m[k - 1] ? p[k - 1] : c, r = m[k + 1] ? p[k + 1] : c, d = m[k - N] ? p[k - N] : c, t = m[k + N] ? p[k + N] : c; p[k] = (l + r + d + t - dv[k]) * 0.25; }
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = i + j * N; if (!m[k]) continue; const c = p[k]; U[k] -= 0.5 * ((m[k + 1] ? p[k + 1] : c) - (m[k - 1] ? p[k - 1] : c)); V[k] -= 0.5 * ((m[k + N] ? p[k + N] : c) - (m[k - N] ? p[k - N] : c)); if (!m[k - 1] || !m[k + 1]) U[k] *= 0.3; if (!m[k - N] || !m[k + N]) V[k] *= 0.3; }
    // 色を運ぶ。かき混ぜるほど、薬全体の色へなじむ
    const mk = 1 - Math.exp(-dt * mixK), nl = this.t2, na = this.p2 || (this.p2 = new Float32Array(N * N)), nb = this.p3 || (this.p3 = new Float32Array(N * N));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = i + j * N; const x = i - U[k] * s, y = j - V[k] * s; let a = this.bil(L, x, y), b = this.bil(A, x, y), c = this.bil(B, x, y); nl[k] = a + (target[0] - a) * mk; na[k] = b + (target[1] - b) * mk; nb[k] = c + (target[2] - c) * mk; }
    this.L = nl; this.t2 = L; this.A = na; this.p2 = A; this.B = nb; this.p3 = B;
    // 水面の波
    const c2 = 0.9 * (N / 2.08) ** 2 * dt * (1 - 0.45 * Math.min(1, vis)), kd = Math.exp(-dt * (1.5 + vis * 5 - D.softRaw * 0.9)), kk = (3 + D.softRaw * 60) * dt;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = i + j * N; if (!m[k]) continue; const c = h[k]; hv[k] = (hv[k] + ((m[k - 1] ? h[k - 1] : c) + (m[k + 1] ? h[k + 1] : c) + (m[k - N] ? h[k - N] : c) + (m[k + N] ? h[k + N] : c) - 4 * c) * Math.min(c2, 0.24 / dt) - c * kk) * kd; }
    for (let k = 0; k < h.length; k++) if (m[k]) h[k] = clamp(h[k] + hv[k] * dt, -0.14, 0.16);
  }
}

export class Liquid {
  constructor(kit) {
    this.f = new Fluid(); this.g = new Group(); this.kit = kit; this.px = new Uint8Array(N * N * 4);
    this.tex = new DataTexture(this.px, N, N, RGBAFormat); this.tex.minFilter = this.tex.magFilter = LinearFilter;
    const RI = 30, SE = 72, pos = new Float32Array(((RI + 1) * SE + 1) * 3), uv = new Float32Array(((RI + 1) * SE + 1) * 2), ix = []; this.RI = RI; this.SE = SE;
    for (let r = 0; r <= RI; r++) for (let s = 0; s < SE; s++) { const k = r * SE + s, a = (s / SE) * Math.PI * 2, q = Math.pow((r + 1) / (RI + 1), 0.85); pos[k * 3] = Math.cos(a) * q; pos[k * 3 + 2] = Math.sin(a) * q; if (r < RI) { const s2 = (s + 1) % SE; ix.push(k, r * SE + s2, k + SE, r * SE + s2, (r + 1) * SE + s2, k + SE); } }
    const c = (RI + 1) * SE; for (let s = 0; s < SE; s++) ix.push(c, (s + 1) % SE, s); for (let k = 0; k <= c; k++) { uv[k * 2] = (pos[k * 3] + 1.04) / 2.08; uv[k * 2 + 1] = (pos[k * 3 + 2] + 1.04) / 2.08; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(ix); this.geo = g;
    this.u = { uDye: { value: this.tex }, uA: { value: new Vector4() }, uB: { value: new Vector4() }, uC: { value: new Vector4() }, uFl: { value: 0 }, uSpin: { value: 0 } };
    const mat = new MeshStandardMaterial({ roughness: 0.12, side: DoubleSide }); mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.u, G); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv; vH=position.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + `uniform sampler2D uDye; uniform vec4 uA,uB,uC; uniform float uT,uFl,uSpin; varying vec2 vQ; varying float vH;
        vec4 cub(vec2 uv){ vec2 s=vec2(${N}.); uv=uv*s-.5; vec2 f=fract(uv); uv-=f; vec2 a=f*f*(3.-2.*f)*.5+f*.5; return texture2D(uDye,(uv+a+.5)/s); }
        vec3 lab(vec3 c){ c.yz=(c.yz-.5)/2.2; float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.291485548*c.z; l=l*l*l;m=m*m*m;s=s*s*s; return clamp(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s),0.,1.); }
        float foam,ice,gl;`)
        .replace('#include <color_fragment>', `
        vec2 q=vQ*2.08-1.04; float r=length(q), an=atan(q.y,q.x); float sw=an*1.+r*5.-uT*.7*(1.-.5*uB.z);
        vec2 warp=vec2(vn(vec3(q*4.,uT*.2)),vn(vec3(q*4.+9.,uT*.2)))-.5; vec3 c=lab(cub(vQ+warp*.03).rgb);
        // 渦のすじ（とろみがあるほど太くはっきり）
        float st=vn(vec3(cos(sw)*2.2+q.x*2.,sin(sw)*2.2+q.y*2.,uT*.12)); c*=.82+.42*smoothstep(.25,.8,st);
        c=mix(c,rainbow(an/6.2832+r*.8-uT*.09)*(.75+.35*st),clamp(uC.y*.92,0.,.92));
        c=mix(c,vec3(1.,.9,.9),smoothstep(.62,.72,vn(vec3(cos(sw)*3.,sin(sw)*3.,r*6.)))*uC.x*.6);
        ice=smoothstep(.52,.6,vn(vec3(q*5.+uT*.04,2.)))*uA.z+smoothstep(.86,1.,r)*uA.z; ice=clamp(ice,0.,1.); c=mix(c,vec3(.8,.94,1.),ice*.8);
        foam=smoothstep(.55-.3*uB.x,.75-.3*uB.x,vn(vec3(q*7.,uT*.15))*.65+vn(vec3(q*15.,uT*.2))*.35)*uB.x; c=mix(c,mix(vec3(1.),c,.35),foam*.85);
        c=mix(c,c*vec3(.55,.8,.95)+vec3(.02,.05,.08),uB.y*.45*(1.-r*r));
        diffuseColor.rgb=c*mix(1.,.55,smoothstep(.82,1.02,r));`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.13,.05,uB.z),.75,max(foam,ice*.6));')
        .replace('#include <emissivemap_fragment>', `
        vec3 V=normalize(vViewPosition); float ndv=saturate(dot(normal,V)); vec3 sc=c/max(.15,max(c.r,max(c.g,c.b)));
        vec3 ge=c*(.26+.22*uB.w*(1.-ndv)); ge+=sc*sc*uA.x*(.22+.5*st)*(.85+.15*sin(uT*2.)); ge+=mix(vec3(1.,.25,.05),vec3(1.,.7,.2),st)*uA.w*smoothstep(.45,.85,vn(vec3(q*6.,uT*.7)))*.9;
        vec3 id=floor(vec3(q*26.,1.)),o=h33(id); float d=length(fract(q*26.)-.5-.3*(o.xy-.5)); ge+=vec3(1.,.95,.8)*smoothstep(.3,0.,d)*pow(max(0.,sin(o.x*6.28+uT*(1.+3.*o.y))),12.)*step(.4,o.z)*uA.y*4.5;
        ge+=sc*uFl*(1.2-r)*1.4; totalEmissiveRadiance=ge;`);
    }; mat.customProgramCacheKey = () => 'liquid';
    this.mesh = new Mesh(g, mat); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.scale.set(R, 1, R); this.g.add(this.mesh);
    // 泡
    this.nb = 30; const bm = new MeshStandardMaterial({ roughness: 0.06, transparent: true, opacity: 0.72, emissive: 0xffffff, emissiveIntensity: 0.12 }); this.bub = new InstancedMesh(new SphereGeometry(1, 16, 10), bm, this.nb); this.bub.frustumCulled = false; this.bub.setColorAt(0, new Color()); this.g.add(this.bub); this.bm = bm;
    this.bs = Array.from({ length: this.nb }, (_, i) => ({ t: -Math.random() * 3, x: 0, y: 0, T: 1, r: 0 })); this.M = new Matrix4(); this.C = new Color(); this.flash = 0; this.onPop = null;
  }
  height(x, y) { const f = this.f, r2 = x * x + y * y; return f.bil(f.h, f.I(x), f.I(y)) - this.dip * (1 - r2) * (1 - r2) * 1.4 + this.dip * 0.35 * r2 + this.dome * (1 - r2); }
  update(dt, t, D, potion, stirSp) {
    const f = this.f; this.dip = clamp((f.energy || 0) * 0.55, 0, 0.13); this.dome = D.softRaw * (0.035 + 0.025 * Math.sin(t * 5.2) * (0.6 + stirSp)) + D.fluff * 0.03;
    f.spin = 0.55 + 0.25 * D.song * Math.sin(t * 2) + 0.4 * D.hotN; f.step(dt, D, potion.lab, 0.38 + stirSp * 1.1);
    if (D.softRaw > 0.05 && Math.random() < dt * 3) f.dent((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, 0.3, 0.5 * D.softRaw);
    const px = this.px; for (let k = 0; k < N * N; k++) { px[k * 4] = f.L[k] * 255; px[k * 4 + 1] = clamp((f.A[k] * 2.2 + 0.5) * 255, 0, 255); px[k * 4 + 2] = clamp((f.B[k] * 2.2 + 0.5) * 255, 0, 255); px[k * 4 + 3] = 255; } this.tex.needsUpdate = true;
    const P = this.geo.attributes.position, Q = this.geo.attributes.normal, a = P.array, b = Q.array, e = 0.04; for (let i = 0; i < a.length; i += 3) { const x = a[i], y = a[i + 2]; a[i + 1] = this.height(x, y); const nx = (this.height(x - e, y) - this.height(x + e, y)) / (2 * e * R), nz = (this.height(x, y - e) - this.height(x, y + e)) / (2 * e * R), l = Math.hypot(nx, 1, nz); b[i] = nx / l; b[i + 1] = 1 / l; b[i + 2] = nz / l; } P.needsUpdate = Q.needsUpdate = true;
    this.flash = Math.max(0, this.flash - dt * 1.3); const lerp = (o, x, y, z, w) => { const k = Math.min(1, dt * 2.5); o.x += (x - o.x) * k; o.y += (y - o.y) * k; o.z += (z - o.z) * k; o.w += (w - o.w) * k; };
    lerp(this.u.uA.value, D.glow, D.sparkle, D.cold, D.hot); lerp(this.u.uB.value, D.fluff, D.clear, Math.min(1, D.visc), D.soft); lerp(this.u.uC.value, D.sweet, D.rain, 0, 0); this.u.uFl.value = this.flash;
    // 泡：熱いと多い、とろみで大きくゆっくり、「大きい」で大粒、「小さい」で細かい
    const rate = (0.55 + 1.1 * D.hotN + 0.5 * D.up + 0.8 * stirSp + 0.35 * D.song) * (1 - 0.45 * Math.min(1, D.visc)) * (1 - 0.5 * D.coldN), act = Math.round(this.nb * clamp(0.35 + rate * 0.4, 0.2, 1));
    for (let i = 0; i < this.nb; i++) {
      const o = this.bs[i]; o.t += dt / o.T * (o.t < 0 ? 1 : rate + 0.25);
      if (o.t >= 1) { if (this.onPop && o.r > 0) this.onPop(o.x, o.y, o.r); if (o.r > 0) f.dent(o.x, o.y, 0.12, 0.5); o.t = -Math.random() * (i < act ? 1.2 : 6); o.r = 0; }
      if (o.t >= 0 && o.r === 0) { const A = Math.random() * 6.283, q = Math.sqrt(Math.random()) * 0.84; o.x = Math.cos(A) * q; o.y = Math.sin(A) * q; o.r = (0.028 + 0.05 * Math.random() ** 2) * Math.pow(D.scale, 1.4) * (1 + 0.9 * Math.min(1, D.visc)); o.T = 0.9 + Math.random() * 1.3; }
      const ii = f.I(o.x), jj = f.I(o.y); if (o.t > 0) { o.x += f.bil(f.u, ii, jj) * dt * 0.8; o.y += f.bil(f.v, ii, jj) * dt * 0.8; const l = Math.hypot(o.x, o.y); if (l > 0.93) { o.x *= 0.93 / l; o.y *= 0.93 / l; } }
      const s = o.t > 0 ? o.r * Math.min(1, o.t * 1.5) * (o.t > 0.94 ? 1 + (o.t - 0.94) * 5 : 1) : 0.0001; this.M.makeScale(s, s * 0.82, s); this.M.setPosition(o.x * R, this.height(o.x, o.y) + s * 0.1, o.y * R); this.bub.setMatrixAt(i, this.M);
      const w = this.kit.lab2lin(f.at(o.x, o.y)); this.C.setRGB(w[0] * 0.75 + 0.25, w[1] * 0.75 + 0.25, w[2] * 0.75 + 0.25); this.bub.setColorAt(i, this.C);
    }
    this.bub.instanceMatrix.needsUpdate = true; this.bub.instanceColor.needsUpdate = true; this.bm.emissiveIntensity = 0.08 + D.glow * 0.5;
  }
}
