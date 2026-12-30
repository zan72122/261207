// 2D の盤面 → 3D の地面。土手、道、浅い水たまり、光の地図
import * as THREE from 'three';
import { CELL, SUB, PAD, GSUB, valueNoise, makeField } from '../gen/board.js';
import { generateCA } from '../gen/ca.js'; import { clearance } from '../gen/metrics.js';
import { U, material, v3, lch } from '../render/core.js'; import { TEX } from '../assets.js';
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

export const WATER_Y = -0.045;
/** 3D に変えるときの設定。METHOD.md 3章で比べる */
export const SHAPE = { wall: 1.55, rough: .55 };

export class Ground {
  constructor(b, look) {
    this.b = b; const { F, nx, nz, step, ox, oz } = b.field; this.nx = nx; this.nz = nz; this.step = step; this.ox = ox; this.oz = oz; const n = valueNoise(b.seed ^ 77), H = this.H = new Float32Array(nx * nz), wet = this.wet = new Float32Array(nx * nz);
    if (look.water) { // 水たまりの形も、同じ 4-5 則のセルオートマトン
      const w = b.w, h = b.h, ca = generateCA({ w, h, p: .5, iters: 4, seed: b.seed ^ 0xabc }), cl = clearance(b.grid, w, h), g = new Uint8Array(w * h).fill(1);
      for (let i = 0; i < g.length; i++) { const x = i % w, y = (i / w) | 0; const far = [b.start, b.goal, b.goal.door, ...b.big, ...b.animals].every(o => Math.hypot((x + .5) * CELL - o.x, (y + .5) * CELL - o.z) > (o === b.goal || o === b.goal.door ? (b.stage.plaza ? 5.2 : 3.4) : 1.9)); if (!ca[i] && cl[i] > 1.35 && far) g[i] = 0; }
      const W = makeField(g, w, h, b.seed ^ 0x77).F; for (let i = 0; i < W.length; i++) wet[i] = ss(.62, .18, W[i]);
    }
    const goal = b.goal;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = ox + i * step, z = oz + j * step, f = F[k]; const q = n.fbm(x * .42 + 9, z * .42, 4), q2 = n.fbm(x * 1.7, z * 1.7 + 50, 3);
      const ex = Math.max(0, -x, -z, x - b.w * CELL, z - b.h * CELL);
      let bank = ss(.40, .84, f + (q2 - .5) * .10); bank = bank * (SHAPE.wall + (q - .5) * 1.5 * SHAPE.rough + ex * .16); if (f > .8) bank += (q2 - .5) * .3 * ss(.8, 1, f);
      H[k] = bank + (q - .5) * .10 + (q2 - .5) * .035 * (1 - ss(.3, .5, f)) - wet[k] * .16;
      const dg = Math.hypot(x - goal.x, z - goal.z); if (dg < 3.2) { const t = ss(3.2, 1.2, dg); H[k] = H[k] * (1 - t * .8) + .06 * t; }
    }
    this.buildMesh(look); this.buildStat(look, n); this.buildGlow();
    if (look.water) this.buildWater(look);
  }
  sample(A, x, z) { const u = Math.min(this.nx - 1.001, Math.max(0, (x - this.ox) / this.step)), v = Math.min(this.nz - 1.001, Math.max(0, (z - this.oz) / this.step)), i = u | 0, j = v | 0, fx = u - i, fy = v - j, k = j * this.nx + i; return (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + this.nx] * (1 - fx) + A[k + this.nx + 1] * fx) * fy; }
  height(x, z) { return this.sample(this.H, x, z); }
  F(x, z) { return this.sample(this.b.field.F, x, z); }
  grad(x, z) { const e = .3; return [(this.F(x + e, z) - this.F(x - e, z)) / (2 * e), (this.F(x, z + e) - this.F(x, z - e)) / (2 * e)]; }
  buildMesh() {
    const { nx, nz, H, step, ox, oz } = this, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6);
    const at = (i, j) => H[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3; P[k] = ox + i * step; P[k + 1] = at(i, j); P[k + 2] = oz + j * step; const a = at(i - 1, j) - at(i + 1, j), b = at(i, j - 1) - at(i, j + 1), l = Math.hypot(a, 2 * step, b); N[k] = a / l; N[k + 1] = 2 * step / l; N[k + 2] = b / l; }
    let q = 0; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (Math.abs(H[a] - H[d]) < Math.abs(H[b] - H[c])) { I[q++] = a; I[q++] = c; I[q++] = d; I[q++] = a; I[q++] = d; I[q++] = b; } else { I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = d; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); this.normals = N;
    const m = material({ uniforms: { mA: { value: TEX.mossA }, mN: { value: TEX.mossN }, lA: { value: TEX.litA }, lN: { value: TEX.litN }, rA: { value: TEX.rockA }, rN: { value: TEX.rockN } },
      vs: 'void vert(inout vec3 P, inout vec3 N){ P=position; N=normal; }', decl: 'uniform sampler2D mA,mN,lA,lN,rA,rN;',
      fs: /* glsl */`void frag(inout Surf s){
        vec4 st=texture2D(uStat,gridUV(vP)); vec2 p=vP.xz; vec3 N=s.n; float big=texture2D(uNoise,p*.023).r, mid=texture2D(uNoise,p*.11).g;
        vec3 ma=texture2D(mA,p*.62).rgb, mn=texture2D(mN,p*.62).rgb; vec2 lp=p*.60+(big-.5)*.5; vec3 la=texture2D(lA,lp).rgb, ln=texture2D(lN,lp).rgb; vec3 l2=texture2D(lA,p.yx*.37+.4).rgb; la=mix(la,l2*1.1,smoothstep(.45,.62,mid)*.55)*vec3(1.08,1.,.9);
        float steep=smoothstep(.80,.52,N.y); vec2 sp=abs(N.x)>abs(N.z)?vP.zy:vP.xy; vec3 ra=texture2D(rA,sp*.45).rgb, rn=texture2D(rN,sp*.45).rgb;
        vec3 tuft=texture2D(mA,p*.17+.3).rgb; ma*=.72+.7*big; ma=mix(ma,ma*vec3(1.25,1.08,.72),smoothstep(.5,.75,mid)); 
        vec3 ms=texture2D(mA,sp*.62).rgb, mk=texture2D(mN,sp*.62).rgb; float side=smoothstep(.86,.66,N.y); ma=mix(ma,ms*(.72+.7*big),side); mn=mix(mn,mk,side); float wear=st.b; float kL=smoothstep(.36,.64,wear+(ln.b-mn.b)*.34+(mid-.5)*.25); 
        vec3 alb=mix(ma*1.12,la*1.15,kL); vec3 nn=mix(mn,ln,kL); float h=mix(mn.b,ln.b,kL);
        float hang=smoothstep(.35,.7,mid+mn.b*.35); float kR=steep*(1.-hang*.92)*.65; vec3 earth=mix(ra*vec3(.52,.47,.39),ms*.8,.45); alb=mix(alb,earth,kR); nn=mix(nn,rn,kR); 
        vec2 d=(nn.xy-.5)*2.; s.n=normalize(N+vec3(d.x,0.,d.y)*(.75-.35*kL)*(N.y));
        float wetk=smoothstep(.02,-.05,vP.y)*uWet; alb*=mix(1.,.55,wetk); s.rough=mix(.95,.45,wetk); s.spec=mix(.35,.9,wetk);
        s.alb=alb*(.62+.38*smoothstep(.1,.6,h)); s.fuzz=(1.-kL)*.75; s.ao=mix(.75,1.,h);
        // 光がうつった苔
        float g=texture2D(uGlow,gridUV(vP)).a; if(g>.002){ float tips=smoothstep(.42,.85,mn.b+(big-.5)*.3)*(1.-kL*.75)*(1.-kR*.7); vec2 c=p*5.2; vec2 id=floor(c); vec2 o=vec2(h21(id),h21(id+7.3))*.7+.15; float dd=length(fract(c)-o); float on=step(.58,h21(id+3.1)); float star=smoothstep(.13,.02,dd)*on*(.65+.35*sin(uTime*1.7+h21(id)*40.)); float edge=smoothstep(.02,.35,g)*smoothstep(1.,.45,g);
          vec3 gc=uGlowCol/max(uGlowCol.r,max(uGlowCol.g,uGlowCol.b)); s.emi=uGlowCol*gc*gc*(tips*.40*g+star*2.4*smoothstep(.25,.8,g)*(1.-kR)+edge*tips*.55); }
      }` .replace('void frag', 'uniform float uWet;\nvoid frag') });
    m.uniforms.uWet = { value: 0 }; m.uniforms.uWet.value = this.b.stage && this.wet.some(v => v > .1) ? 1 : 0;
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false;
  }
  buildStat(look, n) {
    const { nx, nz, H } = this, b = this.b, T = new Uint8Array(nx * nz * 4); let A = H.slice(), B = new Float32Array(nx * nz);
    const blur = r => { for (let j = 0; j < nz; j++) { let s = 0; for (let i = -r; i <= r; i++) s += A[j * nx + Math.min(nx - 1, Math.max(0, i))]; for (let i = 0; i < nx; i++) { B[j * nx + i] = s / (2 * r + 1); s += A[j * nx + Math.min(nx - 1, i + r + 1)] - A[j * nx + Math.max(0, i - r)]; } } for (let i = 0; i < nx; i++) { let s = 0; for (let j = -r; j <= r; j++) s += B[Math.min(nz - 1, Math.max(0, j)) * nx + i]; for (let j = 0; j < nz; j++) { A[j * nx + i] = s / (2 * r + 1); s += B[Math.min(nz - 1, j + r + 1) * nx + i] - B[Math.max(0, j - r) * nx + i]; } } };
    blur(3); blur(3); this.open = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = this.ox + i * this.step, z = this.oz + j * this.step, f = b.field.F[k]; const ao = Math.min(1, Math.max(.3, 1 - Math.max(0, A[k] - H[k]) * .85));
      const near = Math.max(ss(5.5, 1.5, Math.hypot(x - b.start.x, z - b.start.z)), ss(b.stage.plaza ? 12 : 6.5, b.stage.plaza ? 6 : 2, Math.hypot(x - b.goal.x, z - b.goal.z)));
      const op = this.open[k] = Math.min(1, Math.max(ss(.42, .68, n.fbm(x * .13 + 60, z * .13, 3) + (1 - f) * .12), near)); const q = n.fbm(x * .8 + 5, z * .8, 3);
      const wear = ss(.30, .02, f + (q - .5) * .55) * ss(.38, .60, n.fbm(x * .27, z * .27 + 33, 3)) * .95;
      T[k * 4] = ao * 255; T[k * 4 + 1] = (.3 + .7 * op) * 255; T[k * 4 + 2] = Math.min(1, wear) * 255; T[k * 4 + 3] = Math.min(1, f) * 255;
    }
    const t = new THREE.DataTexture(T, nx, nz); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.stat = t;
    U.uStat.value = t; const s = this.step; U.uGrid.value.set(this.ox - s / 2, this.oz - s / 2, 1 / (nx * s), 1 / (nz * s));
  }
  buildGlow() {
    // 光の地図の格子（uStat と同じ範囲を覆う）。rgb = まわりを照らす光、a = 光る苔
    const w = this.gw = (this.b.w + 2 * PAD) * GSUB, h = this.gh = (this.b.h + 2 * PAD) * GSUB; this.gs = CELL / GSUB; this.glowData = new Uint8Array(w * h * 4); const t = new THREE.DataTexture(this.glowData, w, h); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.glowTex = t; U.uGlow.value = t; U.uGlowPx.value.set(1 / w, 1 / h);
  }
  buildWater(look) {
    const g = new THREE.PlaneGeometry(this.b.w * CELL, this.b.h * CELL); g.rotateX(-Math.PI / 2); g.translate(this.b.w * CELL / 2, WATER_Y, this.b.h * CELL / 2); this.ripples = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)); this.ri = 0;
    const m = material({ transparent: true, shadow: false, depthWrite: false, uniforms: { uRip: { value: this.ripples }, uW: { value: look.sky.clone().multiplyScalar(.13) } }, decl: 'uniform vec4 uRip[6]; uniform vec3 uW;', vs: 'void vert(inout vec3 P, inout vec3 N){ P=position; }',
      fs: /* glsl */`void frag(inout Surf s){ vec2 p=vP.xz; vec2 g=(texture2D(uNoise,p*.21+uTime*vec2(.013,.009)).rg-.5)+(texture2D(uNoise,p*.47-uTime*vec2(.017,.011)).gr-.5)*.6; g*=.16;
        for(int i=0;i<6;i++){ float a=uTime-uRip[i].z; if(a<0.||a>2.6) continue; vec2 d=p-uRip[i].xy; float r=length(d)+1e-3; float w=sin((r-a*.75)*24.)*exp(-pow((r-a*.75)*3.2,2.))*exp(-a*1.3)*uRip[i].w; g+=d/r*w*.5; }
        s.n=normalize(vec3(g.x,1.,g.y)); s.alb=uW; s.rough=.12; s.spec=.8; vec3 V=normalize(cameraPosition-vP); float f=pow(1.-max(dot(V,s.n),0.),4.); vec3 gl=texture2D(uGlow,gridUV(vP)+s.n.xz*.02).rgb; vec3 R=reflect(-V,s.n); float az=atan(R.x,R.z)*1.9; float tk=texture2D(uNoise,vec2(az*.35+vP.x*.012,.31)).r, tk2=texture2D(uNoise,vec2(az*1.7,R.y*.22+vP.z*.01)).g; float wood=smoothstep(.44,.52,tk)*smoothstep(.85,.3,R.y)+smoothstep(.46,.60,tk2)*smoothstep(.10,.45,R.y)*.8; wood=clamp(wood,0.,1.); s.emi=gl*(.10+f*.8)+mix(uFogHigh*.95,uFogLow*uFogLow*.22,wood)*(.16+f*.84); s.a=clamp(.50+f*.45,0.,1.); }` });
    this.water = new THREE.Mesh(g, m); this.water.renderOrder = 5; this.water.frustumCulled = false;
  }
  ripple(x, z, k = 1) { if (!this.ripples) return; const r = this.ripples[this.ri++ % 6]; r.set(x, z, U.uTime.value, k); }
}
