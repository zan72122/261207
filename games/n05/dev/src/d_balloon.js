/* ============================================================
   4. 気球（布の形は計算で作る。しおれて眠る → ふくらむ → 起きて飛ぶ）
   ============================================================ */
const ENV = (() => { // 口（半径m）から球（半径R）へ、なめらかに接する輪かく
  const R = 2.55, Cy = 3.42, m = .66; let a = .3, b = 1.5; for (let i = 0; i < 50; i++) { const p = (a + b) / 2, s = (Cy - R * cos(p)) / sin(p), e = m + s * cos(p) - R * sin(p); e > 0 ? a = p : b = p; }
  const phi = (a + b) / 2, L1 = (Cy - R * cos(phi)) / sin(phi), L = L1 + R * (PI - phi); return { R, Cy, m, phi, L1, L, H: Cy + R };
})();
const freeGeo = (o) => o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.isInstancedMesh) q.dispose(); }); // 使い終えた形をメモリから外す
const ROWS = 7, ROW0 = 1.02, ROWH = (ENV.L - .42 - ROW0) / ROWS, FACE_S = ROW0 + ROWH * 2.72; // 模様のマス目：12枚の布 × 7段
const f1 = (x) => { const s = x.toFixed(5); return s.includes('.') ? s : s + '.0'; };
const ENV_GLSL = `
  uniform float uK, uSq; uniform vec2 uBend; uniform vec4 uGulp; uniform float eT;
  vec2 envProf(float v){ float s = v*${f1(ENV.L)}; if(s<${f1(ENV.L1)}) return vec2(${f1(ENV.m)}+s*${f1(cos(ENV.phi))}, s*${f1(sin(ENV.phi))}); float a = ${f1(ENV.phi)}+(s-${f1(ENV.L1)})/${f1(ENV.R)}; return vec2(${f1(ENV.R)}*sin(a), ${f1(ENV.Cy)}-${f1(ENV.R)}*cos(a)); }
  vec3 envP(float lon, float v){
    vec2 q = envProf(v); float lim = clamp(1.-uK,0.,1.), rf = mix(mix(.36,.52,v), 1., smoothstep(0.,1.,clamp(uK*1.12-(1.-v)*.12,0.,1.2)));
    float neck = smoothstep(0.,.16,v); rf = mix(1., rf, neck);
    float gore = pow(abs(sin(lon*6.)),.62); float fm = 1.-.85*exp(-pow(lon/.78,4.)-pow((v-${f1(FACE_S/ENV.L)})/.19,4.)); float r = q.x*rf*(1.+(gore-.72)*.105*neck*fm);
    r *= 1. + lim*neck*fm*(.17*sin(lon*6.+sin(v*7.)*1.5) + .09*sin(lon*10.+v*11.) + .05*sin(v*26.+lon*2.));
    float g1 = (v-uGulp.x)/.12, g2 = (v-uGulp.z)/.12; r *= 1. + neck*(uGulp.y*exp(-g1*g1) + uGulp.w*exp(-g2*g2));
    r *= 1. - uSq*.42*neck; r += neck*.018*sin(eT*1.7+v*8.+lon*2.);
    float y = q.y*mix(.66,1.,smoothstep(0.,.75,uK))*(1.+uSq*neck);
    float be = length(uBend); vec2 o = r*vec2(sin(lon),cos(lon)); if(be<.002) return vec3(o.x,y,o.y);
    vec2 u = uBend/be; float H = ${f1(ENV.H)}*mix(.66,1.,smoothstep(0.,.75,uK)), a = be*clamp(y/H,0.,1.15), rad = H/be; float p = dot(o,u); vec2 q2 = o-u*p; vec2 xz = u*(rad*(1.-cos(a))+p*cos(a))+q2; return vec3(xz.x, rad*sin(a)-p*sin(a), xz.y); }
  vec3 envN(float lon, float v){ float vv = min(v,.985); vec3 p = envP(lon,vv), a = envP(lon+.012,vv)-p, b = envP(lon,vv+.006)-p; return normalize(cross(a,b)); }`;
const envGeo = (nu, nv) => cached(`env${nu}_${nv}`, () => { const P = [], I = [], N = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push((i / nu * 2 - 1) * PI, min(j / nv, .9995), 0); N.push(0, 0, 1); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, b, d, a, d, c); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; });

/* ---- もようの形（布の上のアップリケと、雲にのせるブローチで同じ形を使う） ---- */
const MOTIF = ['star', 'heart', 'flower', 'dot', 'moon', 'clover'];
const MOTIF_COL = [0xffc62e, 0xff6f91, 0xa57bf2, 0x43b6f2, 0xff9440, 0x4fcf86];
const motifGeo = (m) => cached('mo' + m, () => {
  const ext = (s) => { const g = extrude(s, .3, .1, 3, 10); g.translate(0, 0, -.15); return g; };
  if (m === 0) return ext(starShape(1.02, .56, 5)); if (m === 1) return heartGeo(.34);
  if (m === 2) { const s = new T.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU + PI / 2, r = .72 + .22 * cos(a * 5 - PI / 2); i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); } return ext(s); }
  if (m === 3) { const s = new T.Shape(); s.absarc(0, 0, .84, 0, TAU); return ext(s); }
  if (m === 4) { const s = new T.Shape(); for (let i = 0; i <= 24; i++) { const a = mix(.72, TAU - .72, i / 24); i ? s.lineTo(cos(a) * .92, sin(a) * .92) : s.moveTo(cos(a) * .92, sin(a) * .92); } for (let i = 1; i < 20; i++) { const a = mix(TAU - 1.05, 1.05, i / 20); s.lineTo(.36 + cos(a) * .7, sin(a) * .7); } return ext(s); }
  const s = new T.Shape(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = .66 + .27 * abs(cos(a * 2)) ; i ? s.lineTo(cos(a + PI / 4) * r, sin(a + PI / 4) * r) : s.moveTo(cos(a + PI / 4) * r, sin(a + PI / 4) * r); } return ext(s);
});
const MOTIF_GLSL = `
  float sdMotif(float m, vec2 p){ float r = length(p), a = atan(p.x,p.y);
    if(m<.5){ const float k=.628318; float b = mod(a+k,2.*k)-k; vec2 q = r*vec2(cos(b),abs(sin(b))); vec2 e1 = vec2(1.02,0.), e2 = .56*vec2(cos(k),sin(k)); vec2 d = e2-e1, w = q-e1; float t = clamp(dot(w,d)/dot(d,d),0.,1.); float s = sign(d.x*w.y-d.y*w.x); return -s*length(w-d*t)-.05; }
    if(m<1.5){ vec2 q = vec2(abs(p.x),p.y*.96+.62)/1.32; float d = (q.y+q.x>1.) ? length(q-vec2(.25,.75))-.35355 : sqrt(min(dot(q-vec2(0.,1.),q-vec2(0.,1.)), dot(q-.5*max(q.x+q.y,0.),q-.5*max(q.x+q.y,0.))))*sign(q.x-q.y); return d*1.32; }
    if(m<2.5) return (r-(.74+.22*cos(a*5.)))*.72;
    if(m<3.5) return r-.86;
    if(m<4.5) return max(r-.94, .74-length(p-vec2(.50,.10)));
    return (r-(.68+.28*abs(cos((a+.7854)*2.))))*.72; }`;

const envUniK = ['uK', 'uSq', 'uBend', 'uGulp', 'eT'];
class Envelope {
  constructor(o = {}) {
    this.kind = o.kind ?? KINDS[0]; const px = this.px = new Uint8Array(12 * ROWS * 4), tx = this.tx = new T.DataTexture(px, 12, ROWS, T.RGBAFormat); tx.magFilter = tx.minFilter = T.NearestFilter; tx.needsUpdate = true;
    this.cells = Array.from({ length: 12 * ROWS }, () => ({ m: 0, s: 0, v: 0, g: 0 }));
    this.u = { uK: { value: 1 }, uSq: { value: 0 }, uBend: { value: new T.Vector2() }, uGulp: { value: new T.Vector4(-1, 0, -1, 0) }, eT: { value: random() * 9 }, cA: { value: hex(this.kind.a) }, cB: { value: hex(this.kind.b) }, cC: { value: hex(this.kind.c) }, uCells: { value: tx }, uPal: { value: MOTIF_COL.map(hex) }, uFl: { value: 0 }, uEye: { value: 1 }, uJoy: { value: 0 }, uMouth: { value: 0 }, uLook: { value: new T.Vector2() }, uFace: { value: 1 }, aSun: UA.aSun, aSunC: UA.aSunC, aBack: UA.aBack };
    const mat = new T.MeshStandardMaterial({ roughness: .72, metalness: 0, side: T.DoubleSide, envMapIntensity: .5 });
    mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, this.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n varying vec2 vE; varying vec3 vWN, vWP; ${ENV_GLSL}`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = envN(position.x, position.y);').replace('#include <begin_vertex>', 'vec3 transformed = envP(position.x, position.y); vE = position.xy; vWN = mat3(modelMatrix)*objectNormal; vWP = (modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vE; varying vec3 vWN, vWP; uniform vec3 cA,cB,cC,uPal[6],aSun,aSunC; uniform sampler2D uCells; uniform float uFl,uEye,uJoy,uMouth,uFace,aBack; uniform vec2 uLook; ${MOTIF_GLSL}
        float seg(vec2 p, vec2 c, float r, float th, float up){ vec2 q = (p-c)*vec2(1.,up); float a = atan(q.x,q.y); a = clamp(a,-1.15,1.15); return length(q-r*vec2(sin(a),cos(a)))-th; }
        float ell(vec2 p, vec2 r){ float k = length(p/r); return (k-1.)*min(r.x,r.y); }`)
      .replace('#include <color_fragment>', `
        float s = vE.y*${f1(ENV.L)}, gf = (vE.x+3.14159265)*1.9098593, col = min(floor(gf),11.), gx = gf-col-.5; float a0 = ${f1(ENV.phi)}+(s-${f1(ENV.L1)})/${f1(ENV.R)}; float rr = s<${f1(ENV.L1)} ? ${f1(ENV.m)}+s*${f1(cos(ENV.phi))} : ${f1(ENV.R)}*sin(a0); float gw = rr*.5235988; float px = max(fwidth(s), 1e-4)*.9+length(vec2(dFdx(vE.x),dFdy(vE.x)))*rr*.5; px = min(px,.12);
        float odd = mod(col,2.); vec3 c0 = mix(cA,cB,odd);
        // すそのスカラップと、てっぺんの丸いふた
        float sk = .62+.16*sqrt(max(0.,1.-4.*gx*gx)); c0 = mix(cC, c0, smoothstep(-px,px,s-sk)); float cap = ${f1(ENV.L)}-s; c0 = mix(c0, cC, 1.-smoothstep(-px,px,cap-(.40+.07*cos(gx*6.2832))));
        // 縫い目
        float ed = (.5-abs(gx))*gw; c0 *= 1.-.20*(1.-smoothstep(.0,.03+px,ed)); float st = step(.5,fract(s*4.2)); c0 = mix(c0, c0*.90, st*(1.-smoothstep(.012,.012+px*1.5,abs(ed-.075)))*step(px,.05));
        // 集めた雲の もよう
        float rf = (s-${f1(ROW0)})/${f1(ROWH)}, ro = floor(rf); vec3 pc = c0; float glowM = 0.;
        if(ro>=0. && ro<${ROWS}.){ vec4 cel = texelFetch(uCells, ivec2(int(col),int(ro)), 0); float sc = cel.b*1.5; if(sc>.01){ float ra = .385*min(gw,${f1(ROWH)})*sc; vec2 p = vec2(gx*gw,(rf-ro-.5)*${f1(ROWH)})/ra; float tl = (cel.a-.5)*1.4; p = mat2(cos(tl),-sin(tl),sin(tl),cos(tl))*p; float m = floor(cel.r*255./40.+.5), aa = px/ra; float d = sdMotif(m,p); vec3 mc = uPal[int(m)];
          float sh = smoothstep(.42,.0,sdMotif(m,p+vec2(-.06,.13))); pc = mix(pc, pc*.72, sh*.7); pc = mix(vec3(1.,.985,.95), pc, smoothstep(.16-aa,.16+aa,d)); vec3 mm = mc*(1.+.16*p.y); mm = mix(mm, mix(mc,vec3(1.),.42), 1.-smoothstep(.0,.05+aa,abs(d+.15)-.012)); pc = mix(mm, pc, smoothstep(-aa,aa,d)); glowM = 1.-smoothstep(-aa,aa,d); } }
        c0 = pc;
        // 顔（クリーム色のまるい布に、ししゅう）
        float eyeG = 0.;
        if(uFace>.5 && abs(vE.x)<.85){ vec2 p = vec2(vE.x*2.42, s-${f1(FACE_S)}); { float pd = ell(p-vec2(0.,-.06),vec2(1.44,.93)); vec3 fc = mix(cB, vec3(1.,.985,.95), .6); c0 = mix(c0*.80, c0, smoothstep(0.,.16,pd+.0)); c0 = mix(cC, c0, smoothstep(-px,px,pd-.055)); c0 = mix(fc, c0, smoothstep(-px,px,pd)); float an = atan(p.y+.06,p.x); c0 = mix(c0, cC, .75*step(.42,fract(an*8.5))*(1.-smoothstep(.013,.013+px*1.5,abs(pd+.10)))*step(px,.06)); if(pd<0.) glowM = 0.; } vec3 ink = vec3(.115,.075,.10);
          for(int i=0;i<2;i++){ float e = i==0?-1.:1.; vec2 c = vec2(e*.60,.10); float ck = ell(p-vec2(e*1.04,-.30),vec2(.25,.165)); c0 = mix(c0, mix(c0,vec3(1.,.42,.50),.62), 1.-smoothstep(-.09,.05,ck));
            if(uJoy>.5){ float d = seg(p, c-vec2(0.,.14), .21, .052, 1.); c0 = mix(ink,c0,smoothstep(-px,px,d)); }
            else if(uEye<.22){ float d = seg(p, c+vec2(0.,.12), .21, .046, -1.); c0 = mix(ink,c0,smoothstep(-px,px,d)); }
            else { vec2 q = p-c; q.y /= mix(.35,1.,uEye); float d = ell(q,vec2(.205,.285)); float k = 1.-smoothstep(-px,px,d); c0 = mix(c0,ink,k); vec2 lk = uLook*vec2(.055,.07); float h1 = length(q-vec2(.065,.115)-lk)-.078, h2 = length(q-vec2(-.07,-.11)-lk)-.04; vec3 ec = mix(ink, vec3(.36,.22,.34), smoothstep(.02,-.2,q.y)); c0 = mix(c0, ec, k*.8); c0 = mix(c0, vec3(1.), k*(1.-smoothstep(-px,px,h1))); c0 = mix(c0, vec3(1.), k*.85*(1.-smoothstep(-px,px,h2))); eyeG = max(eyeG,k); } }
          float mo = uMouth; vec2 q = p-vec2(0.,-.24); if(mo>.12){ float w = .27, hh = .34*mo; float d = max(ell(q*vec2(1.,1.),vec2(w,hh)), q.y-.02); c0 = mix(vec3(.50,.12,.17), c0, smoothstep(-px,px,d)); float tg = max(ell(q-vec2(0.,-hh*.95),vec2(w*.72,hh*.55)), d+.02); c0 = mix(vec3(1.,.48,.52), c0, smoothstep(-px,px,tg)); }
          else { float d = seg(p, vec2(0.,-.14), .165, .036, -1.); c0 = mix(ink, c0, smoothstep(-px,px,d)); } }
        diffuseColor.rgb = c0;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.74,.16,eyeG);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // 布は光をとおす：火の明かりは内側から、朝日はうしろから
        vec3 wn = normalize(vWN); float th = clamp(dot(-wn,aSun)*.75+.35,0.,1.); vec3 vd = normalize(vWP-cameraPosition); totalEmissiveRadiance += diffuseColor.rgb*(1.-eyeG)*(aSunC*th*(.10+.52*aBack*(.45+.55*pow(clamp(dot(vd,aSun),0.,1.),2.))));
        float up = 1.-vE.y; totalEmissiveRadiance += (diffuseColor.rgb*vec3(1.35,.95,.52)+vec3(.16,.07,.0))*(1.-eyeG*.9)*uFl*(.22+1.15*up*up)*(.82+.18*smoothstep(0.,.10,ed)); totalEmissiveRadiance += diffuseColor.rgb*glowM*.12;`); };
    mat.customProgramCacheKey = () => 'env'; const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dm.onBeforeCompile = (sh) => { for (const k of envUniK) sh.uniforms[k] = this.u[k]; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}`).replace('#include <begin_vertex>', 'vec3 transformed = envP(position.x, position.y);'); }; dm.customProgramCacheKey = () => 'envd';
    this.g = new T.Group(); this.mesh = new T.Mesh(o.lo ? envGeo(72, 26) : envGeo(144, 56), mat); this.mesh.customDepthMaterial = dm; this.mesh.castShadow = !o.lo; this.mesh.receiveShadow = !o.lo; this.mesh.frustumCulled = false; this.g.add(this.mesh);
    this.k = 1; this.kV = 0; this.kT = 1; this.sq = 0; this.sqV = 0; this.bx = 0; this.bz = 0; this.bvx = 0; this.bvz = 0; this.tx0 = 0; this.tz0 = 0; this.gulps = []; this.fl = 0; this.eye = 1; this.eyeT = 1; this.joy = 0; this.mouth = 0; this.mouthT = 0; this.blinkT = 2; this.lx = this.ly = this.lxT = this.lyT = 0; this.parts = []; this.addEars();
  }
  setKind(k) { this.kind = k; this.u.cA.value.set(k.a); this.u.cB.value.set(k.b); this.u.cC.value.set(k.c); this.parts.forEach((p) => { if (p.ear) { this.g.remove(p.o); freeGeo(p.o); } }); this.parts = this.parts.filter((p) => !p.ear); this.addEars(); }
  addEars() { if (!this.kind.ears) return; for (const e of [-1, 1]) { const k = new Kit(); this.kind.ears(k, this.kind, e); const m = k.mesh(M.toy); this.stick(m, e * (this.kind.lon ?? .95), this.kind.v ?? .83, .02, true).ear = true; } }
  // 布の上の点（シェーダと同じ計算）
  prof(v) { const s = v * ENV.L; if (s < ENV.L1) return [ENV.m + s * cos(ENV.phi), s * sin(ENV.phi)]; const a = ENV.phi + (s - ENV.L1) / ENV.R; return [ENV.R * sin(a), ENV.Cy - ENV.R * cos(a)]; }
  point(lon, v, out = V()) {
    const u = this.u, K = u.uK.value, S = u.uSq.value, B = u.uBend.value, G = u.uGulp.value, [qx, qy] = this.prof(v), lim = clamp(1 - K), nk = sstep(0, .16, v); let rf = mix(mix(.36, .52, v), 1, sstep(0, 1, clamp(K * 1.12 - (1 - v) * .12, 0, 1.2))); rf = mix(1, rf, nk);
    const fm = 1 - .85 * exp(-pow(lon / .78, 4) - pow((v - FACE_S / ENV.L) / .19, 4)); let r = qx * rf * (1 + (pow(abs(sin(lon * 6)), .62) - .72) * .105 * nk * fm); r *= 1 + lim * nk * fm * (.17 * sin(lon * 6 + sin(v * 7) * 1.5) + .09 * sin(lon * 10 + v * 11) + .05 * sin(v * 26 + lon * 2)); r *= 1 + nk * (G.y * exp(-pow((v - G.x) / .12, 2)) + G.w * exp(-pow((v - G.z) / .12, 2))); r *= 1 - S * .42 * nk; r += nk * .018 * sin(u.eT.value * 1.7 + v * 8 + lon * 2);
    const hk = mix(.66, 1, sstep(0, .75, K)), y = qy * hk * (1 + S * nk), be = hypot(B.x, B.y), ox = r * sin(lon), oz = r * cos(lon); if (be < .002) return out.set(ox, y, oz); const ux = B.x / be, uz = B.y / be, H = ENV.H * hk, a = be * clamp(y / H, 0, 1.15), rad = H / be, p = ox * ux + oz * uz, c = rad * (1 - cos(a)) + p * cos(a); return out.set(ux * c + ox - ux * p, rad * sin(a) - p * sin(a), uz * c + oz - uz * p);
  }
  frame(lon, v, m) { const vv = min(v, .985), p = this.point(lon, vv, pA), a = this.point(lon + .02, vv, pB).sub(p), b = this.point(lon, vv + .008, pC).sub(p), n = fA.crossVectors(a, b).normalize(); b.normalize(); a.crossVectors(b, n); return m.makeBasis(a, b, n).setPosition(p); }
  stick(o, lon, v, lift = 0, up = false) { const p = { o, lon, v, lift, up, s: 1, rx: 0 }; o.matrixAutoUpdate = false; this.g.add(o); this.parts.push(p); return p; }
  setCell(c, r, m, tilt = .5) { const q = this.cells[r * 12 + c]; q.m = m; q.s = .001; q.v = 0; q.g = 1; q.tilt = tilt; }
  puff(a = .13) { this.gulps.push({ x: .02, a }); if (this.gulps.length > 2) this.gulps.shift(); this.sqV += a * 5; }
  jolt(a) { this.sqV += a; }
  update(dt) {
    const u = this.u; u.eT.value += dt; this.kV += ((this.kT - this.k) * 60 - this.kV * 9) * dt; this.k += this.kV * dt; this.sqV += (-this.sq * 150 - this.sqV * 9) * dt; this.sq += this.sqV * dt; u.uK.value = clamp(this.k, 0, 1.12); u.uSq.value = clamp(this.sq, -.22, .22);
    this.bvx += ((this.tx0 - this.bx) * 26 - this.bvx * 3.6) * dt; this.bvz += ((this.tz0 - this.bz) * 26 - this.bvz * 3.6) * dt; this.bx += this.bvx * dt; this.bz += this.bvz * dt; u.uBend.value.set(this.bx, this.bz);
    for (const g of this.gulps) g.x += dt * 1.5; this.gulps = this.gulps.filter((g) => g.x < 1.2); const [a, b] = this.gulps, ge = (g) => g.a * sstep(-.02, .1, g.x) * (1 - sstep(.75, 1.1, g.x)); u.uGulp.value.set(a ? a.x : -1, a ? ge(a) : 0, b ? b.x : -1, b ? ge(b) : 0);
    this.blinkT -= dt; if (this.blinkT < -.13) this.blinkT = 2.4 + random() * 3; this.eye = damp(this.eye, this.eyeT, 9, dt); u.uEye.value = this.eyeT > .5 && this.blinkT < 0 ? .05 : this.eye; this.joy = max(0, this.joy - dt); u.uJoy.value = this.joy > 0 ? 1 : 0; this.mouth = damp(this.mouth, this.joy > 0 ? max(.85, this.mouthT) : this.mouthT, 12, dt); u.uMouth.value = this.mouth; this.lx = damp(this.lx, this.lxT, 6, dt); this.ly = damp(this.ly, this.lyT, 6, dt); u.uLook.value.set(this.lx, this.ly); u.uFl.value = this.fl;
    let ch = false; for (let i = 0; i < this.cells.length; i++) { const q = this.cells[i]; if (!q.g) continue; q.v += ((q.g - q.s) * 170 - q.v * 13) * dt; q.s += q.v * dt; if (abs(q.g - q.s) < .002 && abs(q.v) < .01) { if (q.done) continue; q.done = true; q.s = q.g; } this.px[i * 4] = q.m * 40; this.px[i * 4 + 2] = clamp(q.s / 1.5) * 255; this.px[i * 4 + 3] = clamp(q.tilt + q.v * .02) * 255; ch = true; } if (ch) this.tx.needsUpdate = true;
    for (const p of this.parts) { this.frame(p.lon, p.v, mTmp); const m = p.o.matrix; if (p.up) { const e = mTmp.elements; fB.set(e[8], e[9], e[10]); pA.setFromMatrixPosition(mTmp); qTmp.setFromUnitVectors(fv.set(0, 1, 0), fB); m.compose(pA.addScaledVector(fB, p.lift), qTmp, fA.set(p.s, p.s, p.s)); } else { m.copy(mTmp).scale(fA.set(p.s, p.s, p.s)); m.elements[12] += mTmp.elements[8] * p.lift; m.elements[13] += mTmp.elements[9] * p.lift; m.elements[14] += mTmp.elements[10] * p.lift; } p.o.matrixWorldNeedsUpdate = true; }
  }
}
/* 気球の種類：周が変わるたびに、ちがう友だちが寝ている */
const KINDS = [
  { id: 'plain', a: 0xff6b5e, b: 0xfff3df, c: 0xffc93d },
  { id: 'bunny', a: 0xff9fc0, b: 0xfff7f4, c: 0xc79bf2, lon: .72, v: .9, ears: (k, c) => { const o = { rough: .75, fuzz: .5 }; k.add(sph(18, 14), c.b, { p: [0, 1.02, 0], s: [.4, 1.18, .26], ...o }); k.add(sph(16, 12), c.a, { p: [0, 1.0, .1], s: [.24, .88, .2], ...o }); } },
  { id: 'bear', a: 0xe8a05a, b: 0xffe9c4, c: 0x5fc6b4, lon: .95, v: .82, ears: (k, c) => { const o = { rough: .75, fuzz: .5 }; k.add(sph(20, 14), c.a, { p: [0, .42, 0], s: [.68, .66, .4], ...o }); k.add(sph(16, 12), c.b, { p: [0, .42, .16], s: [.42, .4, .3], ...o }); } },
  { id: 'cat', a: 0x57b9e8, b: 0xf4fbff, c: 0xff8f6b, lon: .86, v: .84, ears: (k, c) => { const o = { rough: .75, fuzz: .5 }; k.add(lathe([[0, -.2], [.62, -.2], [.66, 0], [.52, .5], [.26, 1.02], [.1, 1.16], [0, 1.18]], 22), c.a, { s: [1, 1, .5], ...o }); k.add(lathe([[0, 0], [.4, 0], [.42, .1], [.3, .46], [.12, .82], [0, .88]], 18), 0xffb3bd, { p: [0, 0, .14], s: [1, 1, .5], ...o }); } },
  { id: 'frog', a: 0x7bcf5e, b: 0xf2ffd9, c: 0xff7f9f, lon: .7, v: .86, ears: (k, c) => { k.add(sph(20, 15), c.a, { p: [0, .3, 0], s: .56, rough: .75, fuzz: .5 }); k.add(sph(16, 12), 0xffffff, { p: [0, .4, .2], s: .42, rough: .5 }); k.add(sph(14, 10), 0x2b2430, { p: [0, .44, .42], s: [.24, .27, .22], rough: .12 }); k.add(sph(8, 6), 0xffffff, { p: [.08, .55, .6], s: .07, glow: .9 }); } },
];
