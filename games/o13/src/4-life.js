/* ============================================================
   4. 生きもの・舞うもの・雪だるま
   ============================================================ */

/* ---------- 舞うもの（花びら・落ち葉・しずく・砂のきらめき） ---------- */
const air = (() => {
  const N = 560, p = [], a1 = new Float32Array(N * 4), a2 = new Float32Array(N * 4), a3 = new Float32Array(N * 3);
  const g = instanced(new T.PlaneGeometry(1, 1), { iA: [a1, 4], iB: [a2, 4], iCol: [a3, 3] }, N); for (const k of ['iA', 'iB', 'iCol']) g.attributes[k].setUsage(T.DynamicDrawUsage);
  const m = seasonal('MeshLambertMaterial', {
    side: T.DoubleSide, vary: 'varying vec2 vUv2; varying vec4 vC;', vhead: 'attribute vec4 iA,iB; attribute vec3 iCol;' + ATLAS.split('\n')[1], fhead: 'vec3 gTex;' + ATLAS,
    vs: `float gl=iB.w; vec3 q=vec3(position.xy*iA.w,0.); float a=iB.x,b=iB.y; q.xy=rot(a)*q.xy; if(gl<.5){ q.yz=rot(b)*q.yz; q.xz=rot(a*.7)*q.xz; } P=iA.xyz+q; N=vec3(0.,.8,.6); vUv2=tileUV(position.xy*vec2(1.,-1.)+.5,iB.z); vC=vec4(iCol,gl);`,
    cut: 'tileCut();', fs: 'diffuseColor.rgb=gTex*vC.rgb; glow+=diffuseColor.rgb*(.18+vC.a*.8); diffuseColor.rgb*=1.-vC.a*.6;', nrm: 'normalize(vWN)'
  });
  const mesh = add(g, m, ''); mesh.frustumCulled = false;
  const free = []; for (let i = N - 1; i >= 0; i--) { free.push(i); p.push({ on: false }); }
  const COL = { petal: ['#ff9dbd', '#ffd0df', '#ff86ae', '#fff0f4'], leaf: ['#e8901a', '#d8401a', '#b31a1a', '#f0b428'], sun: ['#ffc21f', '#ffab10'], snow: ['#f4f9ff'], drop: ['#8fd0ff', '#c8ecff'], heart: ['#ff6f9c', '#ff9ec0'] };
  return {
    /** k: petal leaf sun snow drop heart sand */
    emit(k, x, y, z, vx = 0, vy = 0, vz = 0, o = {}) {
      if (!free.length) return; const i = free.pop(), q = p[i]; const c = k === 'sand' ? SAND[o.q & 3] : lin(COL[k][Math.random() * COL[k].length | 0]);
      Object.assign(q, { on: true, k, x, y, z, vx, vy, vz, a: Math.random() * 6, b: Math.random() * 6, va: (Math.random() - .5) * 3, vb: 1.5 + Math.random() * 3, t: 0, ph: Math.random() * 6, life: o.life || 16, q: o.q || 0, s: (o.s || 1) * { petal: .24, leaf: .40, sun: .24, snow: .16, drop: .16, heart: .34, sand: .15 }[k] * (.75 + Math.random() * .5) });
      const tile = { petal: 4, leaf: 5, sun: 6, snow: 7, drop: 10, heart: 8, sand: o.tile || (Math.random() < .35 ? 9 : 7) }[k]; a2[i * 4 + 2] = tile; a2[i * 4 + 3] = k === 'sand' || k === 'heart' ? 1 : k === 'drop' || k === 'snow' ? .3 : 0; if (k === 'drop' || k === 'heart' || k === 'snow') { a2[i * 4 + 3] = Math.max(.5, a2[i * 4 + 3]); } a3.set([c.r, c.g, c.b], i * 3);
    },
    free: () => free.length,
    update(dt) {
      const t = U.uTime.value, w = U.uWind.value;
      for (let i = 0; i < N; i++) {
        const q = p[i]; if (!q.on) continue; q.t += dt; const light = q.k === 'petal' || q.k === 'leaf' || q.k === 'sun'; let s = q.s * Math.min(1, q.t * 5);
        if (light) { const dr = q.k === 'leaf' ? 1.5 : 1.8; q.vx += ((w.x * .75 + Math.sin(t * 1.7 + q.ph) * .8) - q.vx) * dt * dr; q.vz += ((w.z * .5 + Math.cos(t * 1.3 + q.ph * 2) * .5) - q.vz) * dt * dr; q.vy += ((q.k === 'leaf' ? -1.05 : -.72) + Math.sin(t * 2.6 + q.ph) * .45 - q.vy) * dt * 2.2; }
        else if (q.k === 'sand') { q.vx *= 1 - dt * 1.2; q.vz *= 1 - dt * 1.2; q.vy -= dt * 2.4; s *= sstep(q.life, q.life * .4, q.t); }
        else if (q.k === 'heart') { q.vy += (.7 - q.vy) * dt * 3; q.vx *= 1 - dt * 2; s *= sstep(q.life, q.life * .5, q.t); }
        else q.vy -= dt * (q.k === 'snow' ? 4 : 7);
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.va * dt; q.b += q.vb * dt; if (q.k === 'drop' || q.k === 'heart') { q.a = q.k === 'heart' ? Math.PI + Math.sin(q.t * 3 + q.ph) * .3 : 0; if (q.k === 'heart') q.a -= Math.PI; }
        const e = pondE(q.x, q.z), gy = e < 1 ? POND.y : groundH(q.x, q.z) + snowAt(q.x, q.z) * .3; let dead = q.t > q.life;
        if (q.y < gy + .03) {
          if (q.k === 'sand') { q.y = gy + .03; q.vy = Math.abs(q.vy) * .4; }
          else { dead = true; if (light) { const ch = q.k === 'petal' ? 0 : 2; dab(q.x, q.z, .42, (f, k) => { if (q.k === 'sun') depB[k] = Math.min(.9, depB[k] + .22 * f); else depA[k + ch] = Math.min(1, depA[k + ch] + .16 * f); }); if (e < .95 && season.S(q.x, q.z) % 4 < 2.5) ripple(q.x, q.z, .12); } else if (q.k === 'drop' && e < .95) ripple(q.x, q.z, .25); else if (q.k === 'snow') dab(q.x, q.z, .3, (f, k) => { depA[k + 1] = Math.min(1, depA[k + 1] + .06 * f); }); else if (q.k === 'drop') dab(q.x, q.z, .35, (f, k) => { depA[k + 3] = Math.min(1, depA[k + 3] + .12 * f); }); }
        }
        if (dead) { q.on = false; s = 0; free.push(i); } a1[i * 4] = q.x; a1[i * 4 + 1] = q.y; a1[i * 4 + 2] = q.z; a1[i * 4 + 3] = s; a2[i * 4] = q.a; a2[i * 4 + 1] = q.b;
      }
      for (const k of ['iA', 'iB', 'iCol']) g.attributes[k].needsUpdate = true;
    }
  };
})();
const KIND = ['petal', 'sun', 'leaf', 'snow'];
const qAt = (x, z) => ((Math.floor(season.S(x, z) + .5) % 4) + 4) % 4;
function puff(x, y, z, n, pw = 1, q = qAt(x, z)) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random(); air.emit(KIND[q], x + Math.cos(a) * .2, y + .1, z + Math.sin(a) * .2, Math.cos(a) * 2.2 * r * pw, (1.6 + Math.random() * 2.2) * pw, Math.sin(a) * 1.8 * r * pw); } }
function sparkle(x, y, z, n, q) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = .4 + Math.random(); air.emit('sand', x, y, z, Math.cos(a) * r * 1.4, 1 + Math.random() * 1.8, Math.sin(a) * r, { q, life: .8 + Math.random() * .9 }); } }

/* ---------- 空からふる雪（GPU） ---------- */
{
  const N = 950, a = new Float32Array(N * 4).map(rnd); const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: U,
    vertexShader: COMMON + `attribute vec4 iR; varying float vA; varying vec2 vU; void main(){ float sp=.55+.5*iR.w; float y=mod(iR.y*11.-uTime*sp,11.); vec3 p=vec3((iR.x-.5)*32.+sin(uTime*.6+iR.z*30.)*.5+uWind.x*(11.-y)*.12, y, -14.+iR.z*25.+cos(uTime*.5+iR.x*30.)*.4); float S=seasonD(clamp(delayV(p.xz)*.9+p.y*.012,0.,.985)); vA=wS(S,3.)*(.55+.45*sin(uTime*.11+1.))*smoothstep(0.,.5,y)*smoothstep(11.,10.,y); vU=position.xy; vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*(.075+.075*iR.w)*step(.01,vA); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying float vA; varying vec2 vU; void main(){ float r=length(vU)*2.; float a=smoothstep(1.,.3,r)*vA; if(a<.01) discard; gl_FragColor=vec4(.97,.985,1.,a*.95); }`
  });
  const s = new T.Mesh(instanced(new T.PlaneGeometry(1, 1), { iR: [a, 4] }, N), m); s.frustumCulled = false; s.renderOrder = 8; scene.add(s);
}

/* ---------- ちょうちょ（春夏）と とんぼ（秋） ---------- */
function flutter(n, geo, seasons, flap, amp, pal) {
  const A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 3), g = instanced(geo, { iA: [A, 4], iB: [B, 4], iCol: [C, 3] }, n);
  const m = seasonal('MeshLambertMaterial', { vc: true, side: T.DoubleSide, vary: 'varying vec3 vC;', vhead: 'attribute vec4 iA,iB; attribute vec3 iCol; attribute float aTag;', vs: `vec3 q=position; if(abs(aTag)>.5){ float f=sin(uTime*${flap}.+iB.y)*${amp}+iB.z; float s=sign(aTag); q=vec3(s*abs(q.x)*cos(f),q.y+abs(q.x)*sin(f),q.z); } q.yz=rot(-.25)*q.yz; q.xz=rot(iB.x)*q.xz; P=iA.xyz+q*iA.w; N=vec3(0.,.8,.6); vC=color*mix(vec3(1.),iCol,step(.5,abs(aTag)));`, fs: 'diffuseColor.rgb=vC; glow+=vC*.25;', nrm: 'normalize(vWN)' });
  add(g, m, 'c').frustumCulled = false; const L = [];
  for (let i = 0; i < n; i++) { L.push({ p: V3(rr(-8, 8), rr(1, 3), rr(-3, 6)), v: V3(), g: V3(rr(-8, 8), 2, rr(-3, 6)), t: 0, s: 0, y: 0, rest: 0 }); B[i * 4 + 1] = rnd() * 9; const c = lin(pal[i % pal.length]); C.set([c.r, c.g, c.b], i * 3); }
  return {
    L, call(x, y, z) { for (const b of L) if (Math.random() < .75) { b.g.set(x + rr(-.8, .8), y + rr(.4, 1.6), z + rr(-.5, .8)); b.t = 3.5; b.rest = 0; } },
    update(dt) {
      L.forEach((b, i) => {
        b.t -= dt; if (b.t < 0) { b.t = rr(1.8, 4.5); if (b.rest <= 0 && Math.random() < .35) { b.rest = rr(1.5, 3.5); } const a = rnd() * TAU; b.g.set(clamp(b.p.x + Math.cos(a) * 4, -10, 10), rr(.9, 3.6), clamp(b.p.z + Math.sin(a) * 3, -5, 5.5)); }
        b.rest -= dt; const k = b.rest > 0 ? .25 : 1; const t = U.uTime.value; b.v.x += ((b.g.x - b.p.x) * .9 * k + Math.sin(t * 3 + i * 2) * 1.2 * k - b.v.x) * dt * 1.6; b.v.y += ((b.g.y - b.p.y) * 1.2 + Math.sin(t * 5 + i) * 1.1 * k - b.v.y) * dt * 2; b.v.z += ((b.g.z - b.p.z) * .9 * k - b.v.z) * dt * 1.6; b.p.addScaledVector(b.v, dt);
        const r = Math.hypot(b.p.x, b.p.z); if (r < 2.4) { b.p.x += b.p.x / (r + .1) * dt * 3; b.p.z += (b.p.z >= 0 ? 1 : -1) * dt * 3; }
        const on = seasons.includes(qAt(b.p.x, b.p.z)) ? 1 : 0; b.s += (on - b.s) * dt * 1.5; if (b.v.x * b.v.x + b.v.z * b.v.z > .05) { let d = Math.atan2(b.v.x, b.v.z) - b.y; d = Math.atan2(Math.sin(d), Math.cos(d)); b.y += d * dt * 3; }
        A.set([b.p.x, b.p.y, b.p.z, b.s < .03 ? 0 : b.s], i * 4); B[i * 4] = -b.y; B[i * 4 + 2] = b.rest > 0 ? .5 : .25;
      }); g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = true;
    }
  };
}
const wing = (pts, c0, c1) => { const p = [0, 0, 0], ix = []; pts.forEach(([x, z]) => p.push(x, 0, z)); for (let i = 1; i < pts.length; i++) ix.push(0, i, i + 1); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(p.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); return { g, c: (x, y, z) => lin(c0).lerp(lin(c1), clamp(Math.hypot(x, z) * 3.2, 0, 1)) }; };
const gButter = (() => { const u = [[.02, .02], [.10, .20], [.24, .27], [.31, .20], [.27, .06], [.16, -.01], [.02, -.01]], d = [[.02, 0], [.18, 0], [.24, -.09], [.19, -.21], [.09, -.20], [.02, -.04]], l = []; for (const s of [1, -1]) for (const w of [u, d]) l.push({ ...wing(w, '#ffffff', '#c9c9c9'), t: s }); l.push({ g: ball(.028, 8, 6), m: mtx(0, 0, 0, 0, 0, 0, .8, .8, 5), c: '#4a3428' }); return merge(l); })();
const gDragon = (() => { const u = [[.02, .03], [.18, .08], [.40, .09], [.43, .05], [.20, .02], [.02, 0]], d = [[.02, 0], [.2, -.02], [.39, -.06], [.38, -.12], [.18, -.10], [.02, -.04]], l = []; for (const s of [1, -1]) for (const w of [u, d]) l.push({ ...wing(w, '#ffffff', '#fff2dc'), t: s }); l.push({ g: ball(.05, 8, 6), m: mtx(0, .01, .02, 0, 0, 0, .8, .8, 1.5), c: '#c8321c' }, { g: cyl(.02, .024, .42, 6), m: mtx(0, 0, -.02, -Math.PI / 2, 0, 0), c: '#e0452a' }, { g: ball(.045, 8, 6), m: mtx(0, .01, .11, 0, 0, 0, 1.3, .9, .8), c: '#7a2a18' }); return merge(l); })();
const butterflies = flutter(8, gButter, [0, 1], 15, '.95', ['#ffe45c', '#ffffff', '#ff9ec7', '#8fc7ff', '#ffb347']);
const dragonflies = flutter(7, gDragon, [2], 46, '.28', ['#fff6e4']);

/* ---------- なめらかな体を作る（距離関数 → 面） ---------- */
function meshSDF(f, lo, hi, n) {
  const [nx, ny, nz] = n, s = [(hi[0] - lo[0]) / nx, (hi[1] - lo[1]) / ny, (hi[2] - lo[2]) / nz], W = nx + 1, H = ny + 1, val = new Float32Array(W * H * (nz + 1)), id = new Int32Array(W * H * (nz + 1)).fill(-1), I = (i, j, k) => (k * H + j) * W + i;
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) val[I(i, j, k)] = f(lo[0] + i * s[0], lo[1] + j * s[1], lo[2] + k * s[2]);
  const p = [], nn = [], ix = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let c = 0, X = 0, Y = 0, Z = 0; const v = (a, b, d) => val[I(i + a, j + b, k + d)];
    const e = (a, b) => { const u = v(...a), w = v(...b); if ((u < 0) !== (w < 0)) { const t = u / (u - w); X += mix(a[0], b[0], t); Y += mix(a[1], b[1], t); Z += mix(a[2], b[2], t); c++; } };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { e([0, a, b], [1, a, b]); e([a, 0, b], [a, 1, b]); e([a, b, 0], [a, b, 1]); }
    if (c) { const x = lo[0] + (i + X / c) * s[0], y = lo[1] + (j + Y / c) * s[1], z = lo[2] + (k + Z / c) * s[2], h = .004; id[I(i, j, k)] = p.length / 3; p.push(x, y, z); const g = V3(f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)).normalize(); nn.push(g.x, g.y, g.z); }
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const a = val[I(i, j, k)] < 0; if (a !== val[I(i + 1, j, k)] < 0) quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], a); if (a !== val[I(i, j + 1, k)] < 0) quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], a); if (a !== val[I(i, j, k + 1)] < 0) quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], a); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nn), 3)); g.setIndex(ix); return g;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const ell = (x, y, z, c, r) => { const X = (x - c[0]) / r[0], Y = (y - c[1]) / r[1], Z = (z - c[2]) / r[2], k = Math.sqrt(X * X + Y * Y + Z * Z), m = Math.sqrt(X * X / (r[0] * r[0]) + Y * Y / (r[1] * r[1]) + Z * Z / (r[2] * r[2])); return m < 1e-6 ? -Math.min(...r) : k * (k - 1) / m; };

/** その奥行きで画面に見えている横幅の半分 */
const viewX = z => (CAM0.z - z) * Math.tan(camera.fov * Math.PI / 360) * camera.aspect * .97;

/* ---------- うさぎ（冬は白、夏は茶色。春と秋はまだらに生えかわる） ---------- */
const bunny = (() => {
  const root = new T.Group(), body = new T.Group(), head = new T.Group(); scene.add(root); root.add(body); body.add(head); head.position.set(0, .60, .24);
  const coat = { value: 1 };
  const fur = seasonal('MeshLambertMaterial', {
    vc: true, uniforms: { uCoat: coat }, vary: 'varying vec3 vLP;', vs: 'vLP=position;', fhead: 'uniform float uCoat;',
    fs: /* glsl */`float n=texture2D(tNoise,vLP.xy*.55+vLP.z*.4).g*.7+texture2D(tNoise,vLP.zy*1.6).b*.3; vec3 br=mix(vec3(.36,.19,.085),vec3(.60,.36,.18),n); br=mix(br,vec3(.94,.84,.72),vColor.g); vec3 wh=mix(vec3(.80,.83,.92),vec3(.97,.97,.99),n); float k=smoothstep(n*.86-.03,n*.86+.09,uCoat*1.02-.05); vec3 c=mix(br,wh,k); c=mix(c,vec3(.98,.56,.60),vColor.b); diffuseColor.rgb=c; vec3 V=normalize(cameraPosition-vWP); glow+=c*pow(1.-max(dot(normalize(vWN),V),0.),2.5)*.35+c*.06;`
  });
  const white = (g, fn) => { const a = g.attributes.position, c = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) c.set([0, clamp(fn(a.getX(i), a.getY(i), a.getZ(i)), 0, 1), 0], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const bf = (x, y, z) => { x = Math.abs(x); let d = ell(x, y, z, [0, .34, -.16], [.30, .31, .34]); d = smin(d, ell(x, y, z, [0, .37, .14], [.215, .24, .22]), .16); d = smin(d, ell(x, y, z, [.21, .20, -.14], [.135, .19, .22]), .05); d = smin(d, ell(x, y, z, [.205, .055, .05], [.075, .055, .19]), .04); d = smin(d, ell(x, y, z, [.095, .13, .27], [.062, .15, .07]), .05); d = smin(d, ell(x, y, z, [.095, .045, .33], [.066, .045, .10]), .03); d = smin(d, ell(x, y, z, [0, .29, -.50], [.105, .105, .10]), .03); return d; };
  add(white(meshSDF(bf, [-.42, -.04, -.66], [.42, .74, .50], [34, 32, 46]), (x, y, z) => sstep(.24, .10, y) * .9 + sstep(-.43, -.50, z) + sstep(.30, .36, z) * .7), fur, 'cr', body);
  const hf = (x, y, z) => { x = Math.abs(x); let d = ell(x, y, z, [0, .09, .06], [.205, .195, .215]); d = smin(d, ell(x, y, z, [.085, .02, .17], [.10, .085, .095]), .08); d = smin(d, ell(x, y, z, [0, .05, .22], [.07, .06, .06]), .05); return d; };
  add(white(meshSDF(hf, [-.28, -.16, -.22], [.28, .34, .36], [28, 25, 29]), (x, y, z) => sstep(.07, -.02, y) * sstep(.02, .14, z)), fur, 'cr', head);
  const ears = []; for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(s * .085, .25, .02); head.add(e); const ef = (x, y, z) => { const d = ell(x, y, z, [0, .20, 0], [.068, .235, .034]); return Math.max(d, -ell(x, y, z, [0, .20, .034], [.043, .19, .026])); };
    const g = meshSDF(ef, [-.09, -.06, -.06], [.09, .47, .06], [22, 40, 18]), a = g.attributes.position, c = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); c[i * 3 + 2] = z > 0.004 && Math.abs(x) < .042 && y > .03 && y < .38 ? .85 : 0; } g.setAttribute('color', new T.BufferAttribute(c, 3)); add(g, fur, 'c', e); ears.push(e);
  }
  const eyeM = seasonal('MeshLambertMaterial', { params: { color: '#23140e' }, fs: 'vec3 V=normalize(cameraPosition-vWP); vec3 R=reflect(-V,normalize(vWN)); glow+=vec3(1.)*smoothstep(.90,.95,dot(R,normalize(vec3(-.25,.75,.6))))+vec3(.35,.22,.18)*smoothstep(-.1,-.9,R.y)*.4;' });
  const eyes = []; for (const s of [-1, 1]) { const e = add(ball(.040, 14, 12), eyeM, '', head); e.position.set(s * .165, .115, .165); e.scale.set(.7, 1.1, 1); eyes.push(e); }
  const nose = add(ball(.026, 10, 8), seasonal('MeshLambertMaterial', { params: { color: '#e8788a' } }), '', head); nose.position.set(0, .075, .278); nose.scale.set(1.25, .8, .8);
  root.scale.setScalar(1.35);
  const B = {
    root, x: -3.3, z: 3.9, yaw: .6, y: 0, hop: 0, st: 'idle', t: 1.5, tx: 0, tz: 0, look: null, blink: 2, wigg: 0, happy: 0, coat, fx: 0, fz: 0, push: 0,
    go(x, z, then) { this.tz = clamp(z, -4, 5.6); const lim = viewX(this.tz) - .6; this.tx = clamp(x, -lim, lim); this.st = 'go'; this.then = then || null; this.stuck = 0; },
    joy() { this.happy = 1.1; for (let i = 0; i < 4; i++) air.emit('heart', this.x + rr(-.3, .3), 1.5, this.z, rr(-.6, .6), rr(1, 2), rr(-.2, .2), { life: 1.8 }); },
    block(x, z) { const r = Math.hypot(x, z); if (r < 2.15 && z > -2 || Math.hypot(x, z + 2.3) < 1) return true; if (pondE(x, z) < 1.18 && !(qAt(x, z) === 3 && season.ages[3] > .25)) return true; return trees.some(t => Math.hypot(x - t.x, z - t.z) < 1) || men.some(m => m.on && Math.hypot(x - m.x, z - m.z) < .8); },
    update(dt) {
      const t = U.uTime.value; coat.value += ((((q) => q === 3 ? 1 : q === 1 ? 0 : q === 0 ? 1 - clamp(season.ages[0] * 1.1, 0, .8) : clamp(season.ages[2] * .9 - .1, 0, .45))(qAt(this.x, this.z))) - coat.value) * dt * .5;
      const turn = (x, z, k) => { let d = Math.atan2(x - this.x, z - this.z) - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += clamp(d, -1, 1) * dt * k; return Math.abs(d); };
      let sq = 0, pitch = 0; this.happy = Math.max(0, this.happy - dt); this.t -= dt;
      if (this.hop > 0) { // とんでいる
        this.hop -= dt; const u = 1 - clamp(this.hop / this.hopT, 0, 1); this.x = mix(this.fx, this.gx, u); this.z = mix(this.fz, this.gz, u); this.y = Math.sin(u * Math.PI) * this.hopH; pitch = -Math.cos(u * Math.PI) * .32; sq = Math.sin(u * Math.PI) * .14;
        if (this.hop <= 0) { this.y = 0; this.land = .16; sfx.hop(); const q = qAt(this.x, this.z); for (const s of [-1, 1]) dab(this.x + Math.cos(this.yaw) * .2 * s, this.z - Math.sin(this.yaw) * .2 * s, .34, (f, k) => { depA[k + 1] *= 1 - .55 * f; depB[k + 1] = Math.min(1, depB[k + 1] + .3 * f); }); if (q === 3) puff(this.x, .05, this.z, 2, .4, 3); else if (q === 2) puff(this.x, .05, this.z, 1, .5, 2); if (pondE(this.x, this.z) < 1) this.crk = 1; }
      } else if (this.land > 0) { this.land -= dt; sq = -Math.sin(clamp(this.land / .16, 0, 1) * Math.PI) * .20; }
      else if (this.st === 'go') {
        const dx = this.tx - this.x, dz = this.tz - this.z, L = Math.hypot(dx, dz); if (L < .5 || this.stuck > 9) { this.st = 'idle'; this.t = rr(1.5, 4); if (this.then) { const f = this.then; this.then = null; f(); } }
        else {
          let a = Math.atan2(dx, dz); const st = Math.min(L, .95); let ok = false; // よけ道をさがす
          for (const o of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1]) { const s = o * (this.side || 1), nx = this.x + Math.sin(a + s) * st, nz = this.z + Math.cos(a + s) * st; if (!this.block(nx, nz)) { this.gx = nx; this.gz = nz; if (Math.abs(o) > .4) { this.stuck += .35; this.side = Math.sign(s) * (this.side || 1) * (this.side || 1); } ok = true; break; } }
          if (!ok) { this.stuck = 99; this.gx = this.x + dx / L * .5; this.gz = this.z + dz / L * .5; } if (turn(this.gx, this.gz, 9) < .7) { this.fx = this.x; this.fz = this.z; this.hopT = this.hop = .40; this.hopH = .42; }
        }
      } else if (this.happy > 0 && this.y === 0) { this.fx = this.gx = this.x; this.fz = this.gz = this.z; this.hop = this.hopT = .42; this.hopH = .65; }
      else { if (this.look) turn(this.look.x, this.look.z, 3); if (this.t < 0) { const r = Math.random(); if (r < .55) { for (let i = 0; i < 9; i++) { const z = rr(1.4, 5.4), x = rr(-1, 1) * viewX(z) * .9; if (!this.block(x, z)) { this.go(x, z); break; } } } else { this.look = { x: this.x + rr(-3, 3), z: this.z + rr(0, 5) }; this.wigg = 1; } this.t = rr(2, 5); } }
      this.wigg = Math.max(0, this.wigg - dt * .6); this.blink -= dt; if (this.blink < 0) this.blink = rr(1.6, 4.5);
      const gy = (pondE(this.x, this.z) < 1 ? POND.y : groundH(this.x, this.z)) + snowAt(this.x, this.z) * .16; root.position.set(this.x, gy + this.y, this.z); root.rotation.y = this.yaw; const br = Math.sin(t * 2.6) * .012; body.scale.set(1 - sq * .5 - br * .5, 1 + sq + br, 1 - sq * .3); body.rotation.x = pitch - (this.push > 0 ? .5 * Math.sin(clamp(this.push, 0, 1) * Math.PI) : 0); this.push = Math.max(0, this.push - dt * 1.3);
      const idle = this.st === 'idle' && this.hop <= 0; head.rotation.set((idle ? Math.sin(t * .7) * .10 : 0) + (this.wigg > 0 ? .22 * this.wigg : 0) - pitch * .5, idle ? Math.sin(t * .43) * .35 : 0, idle ? Math.sin(t * .6 + 1) * .08 : 0); nose.position.y = .075 + Math.sin(t * 17) * .003 * (1 + this.wigg);
      ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(-.18 - this.y * .9 + pitch * 1.2 + (Math.sin(t * .9 + i * 2) > .93 ? Math.sin(t * 24) * .15 : 0), 0, -s * (.17 + .08 * Math.sin(t * .8 + i))); }); const bl = this.blink < .12 ? .12 : 1.1; eyes.forEach(e => e.scale.y = this.happy > 0 ? .35 : bl);
    }
  }; return B;
})();

/* ---------- 雪だるま（さわると大きくなり、春にとけて ぼうしとにんじんが残る） ---------- */
const men = [];
const manGeo = (() => {
  const b = (r) => { const g = new T.SphereGeometry(r, 28, 20), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + .02 * Math.sin(x * 9 + r * 30) * Math.cos(z * 8) + .015 * Math.sin(y * 11 + x * 4); a.setXYZ(i, x * k, y * k, z * k); } return g; };
  const hat = merge([{ g: new T.LatheGeometry([[0, .30], [.15, .30], [.17, .28], [.20, .02], [.22, 0]].map(p => new T.Vector2(...p)).reverse(), 22), c: '#e8483f' }, { g: new T.TorusGeometry(.205, .022, 7, 24), m: mtx(0, .02, 0, Math.PI / 2, 0, 0), c: '#fff1e0' }, { g: new T.TorusGeometry(.19, .012, 6, 24, Math.PI), m: mtx(0, .02, 0, .5, 0, Math.PI, 1), c: '#ffe07a' }]);
  const car = merge([{ g: new T.ConeGeometry(.042, .26, 9, 3), m: mtx(0, 0, .13, Math.PI / 2, 0, 0), c: '#ff8a25' }]);
  const twig = merge([{ g: cyl(.022, .012, .55, 5), c: '#6b452c' }, { g: cyl(.013, .008, .16, 4), m: mtx(0, .36, 0, 0, 0, .7), c: '#6b452c' }, { g: cyl(.013, .008, .15, 4), m: mtx(0, .42, 0, .5, 0, -.7), c: '#6b452c' }]);
  const scarf = merge([{ g: new T.TorusGeometry(.215, .055, 9, 28), m: mtx(0, 0, 0, Math.PI / 2, 0, 0, 1, 1, .8), c: '#3f8fe0' }, { g: new T.BoxGeometry(.10, .32, .05, 1, 3, 1), m: mtx(.12, -.16, .20, -.18, .3, .1), c: '#5aa6f0' }]);
  const face = merge([...[-1, 1].map(s => ({ g: ball(.027, 9, 7), m: mtx(s * .085, .05, .215), c: '#2c2422' })), ...[-2, -1, 0, 1, 2].map(k => ({ g: ball(.013, 6, 5), m: mtx(k * .034, -.075 + k * k * .008, .222), c: '#2c2422' })), ...[-1, 1].map(s => ({ g: ball(.04, 9, 7), m: mtx(s * .15, -.02, .175, 0, 0, 0, 1, .7, .5), c: '#ffb3bd' }))]);
  const btn = merge([{ g: ball(.028, 8, 6), c: '#7a4cc0' }]); return { b1: b(.46), b2: b(.335), b3: b(.245), hat, car, twig, scarf, face, btn };
})();
const snowBallMat = seasonal('MeshLambertMaterial', { fs: 'vec4 n=texture2D(tNoise,(vWP.xy+vWP.z)*.9); diffuseColor.rgb=mix(vec3(.80,.88,.99),vec3(.97,.985,1.),n.g*.6+.4*smoothstep(-.6,.6,vWN.y)); glow+=vec3(.10,.13,.18)*.5;' });
const partMat = seasonal('MeshLambertMaterial', { vc: true, fs: 'glow+=diffuseColor.rgb*.10;' });
function makeMan(x, z) {
  let m = men.find(q => !q.on); if (!m) { if (men.length < 6) { m = {}; men.push(m); const g = m.g = new T.Group(); scene.add(g); m.b = [manGeo.b1, manGeo.b2, manGeo.b3].map(q => add(q, snowBallMat, 'cr', g)); for (const k of ['hat', 'car', 'scarf', 'face']) m[k] = add(manGeo[k], partMat, 'c', g); m.tw = [-1, 1].map(() => add(manGeo.twig, partMat, 'c', g)); m.bt = [0, 1].map(() => add(manGeo.btn, partMat, '', g)); } else { m = men.reduce((a, b) => a.t0 < b.t0 ? a : b); } }
  Object.assign(m, { on: true, x, z, st: 0, gr: [0, 0, 0, 0], melt: 0, t0: U.uTime.value, S0: Math.round(season.S(x, z)), yaw: clamp(-x * .05, -.5, .5) + rr(-.2, .2), wob: 0, fade: 1, sc: rr(.95, 1.25), hs: rnd() * 6 }); m.g.position.set(x, 0, z); return m;
}
function manUpdate(m, dt) {
  if (!m.on) { m.g.visible = false; return; } m.g.visible = true; const s = season.S(m.x, m.z); const warm = clamp(s - m.S0, 0, 1);
  for (let i = 0; i < 4; i++) m.gr[i] += ((i <= m.st ? 1 : 0) - m.gr[i]) * Math.min(1, dt * 5); m.wob *= 1 - dt * 3; if (warm > .5) m.melt = Math.min(1, m.melt + dt / (warm > .99 && season.ages[1] < season.ages[0] || s - m.S0 > 1.4 ? 7 : 22)); if (s - m.S0 > 1.6) m.fade = Math.max(0, m.fade - dt / 6); if (m.fade <= 0) { m.on = false; return; }
  if (m.melt > 0 && m.melt < 1) { if (Math.random() < dt * 5) { const a = Math.random() * TAU; air.emit('drop', m.x + Math.cos(a) * .4, .3 + Math.random() * .9 * (1 - m.melt), m.z + Math.sin(a) * .4, 0, 0, 0, { s: .7 }); } dab(m.x, m.z, 1.25, (f, k) => { depA[k + 3] = Math.min(1, depA[k + 3] + dt * .10 * f); }); }
  const M = m.melt, e = [.0, .25, .5].map(o => sstep(o * .5, .55 + o * .9, 1 - 0) * 0 + clamp(M * 1.7 - (0.55 - o * 1.1 < 0 ? 0 : .55 - o * 1.1), 0, 1)); // 上から順にとける
  const h = [1 - e[0], 1 - e[1], 1 - e[2]], wd = [1 + e[0] * .55, 1 + e[1] * .35, 1 + e[2] * .25], y0 = groundH(m.x, m.z), sn = snowAt(m.x, m.z) * .28, t = U.uTime.value; let y = -.06;
  const R = [.46, .335, .245], top = []; m.b.forEach((b, i) => { const k = Math.max(.001, backOutJ(m.gr[i])) * Math.pow(clamp(h[i], 0, 1), .8); const vis = m.gr[i] > .02 && h[i] > .02; b.visible = vis; b.scale.set(Math.max(.01, k * wd[i]), Math.max(.01, k), Math.max(.01, k * wd[i])); const r = R[i] * k; y += i ? r * .74 : r; b.position.set(0, y, 0); top.push(y); y += r * .74; });
  const g = m.g; g.position.y = y0 + sn; g.rotation.set(0, m.yaw, Math.sin(t * 9) * m.wob * .14 + M * .12 * Math.sin(m.hs)); g.scale.setScalar(m.sc);
  const f = m.gr[3] * m.fade, lay = sstep(.55, .85, M), hy = top[2]; const show = f > .02; for (const k of ['hat', 'car', 'scarf', 'face']) m[k].visible = show; m.tw.forEach(q => q.visible = show); m.bt.forEach(q => q.visible = show);
  const low = -sn / m.sc; m.hat.scale.setScalar(f); m.hat.position.set(lay * .32, mix(hy + .19 * h[2] + .01, low + .05, lay), lay * .12); m.hat.rotation.set(lay * .25 - .1, 0, .12 - lay * .5); m.car.scale.setScalar(f); m.car.position.set(-lay * .28, mix(hy, low + .05, lay), mix(.22, .42, lay)); m.car.rotation.set(lay * .1, -lay * 1.1, 0); m.face.scale.setScalar(Math.max(.01, f * (1 - lay))); m.face.position.y = hy; m.scarf.scale.set(f * (1 + lay * .5), f, f * (1 + lay * .4)); m.scarf.position.set(0, mix(hy - .19 * h[2], low + .04, lay), 0);
  m.tw.forEach((q, i) => { const s = i ? 1 : -1; q.scale.setScalar(f); q.position.set(s * mix(.28, .5, lay), mix(top[1] + .03, low + .04, lay), lay * .2 * s); q.rotation.set(0, lay * .8, -s * mix(.95 + Math.sin(t * 2 + i) * .12 * (1 - M), 1.55, lay)); }); m.bt.forEach((q, i) => { q.scale.setScalar(f); q.position.set(lay * (.2 - i * .5), mix(top[1] + .10 - i * .17, low + .03, lay), mix(.33 - i * .0 + (i ? .0 : -.01), .5 + i * .15, lay)); });
}
const backOutJ = x => { x = clamp(x, 0, 1) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
