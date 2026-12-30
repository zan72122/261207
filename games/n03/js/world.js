'use strict';
// ───────────────────────── 11. 雲 ─────────────────────────
const CLOUD_FRAG = `varying vec3 vN,vV,vW,vC; uniform vec3 cl,cs,cr,sd,fc,tc; uniform float t,fogN,fogF,fogA,gl,cand;
    float n3(vec3 p){ return sin(p.x)*sin(p.y)*sin(p.z); }
    void main(){ vec3 q = vW*BQ; vec3 b = vec3(n3(q)+.5*n3(q*2.3+1.),n3(q+3.1)+.5*n3(q*2.1+4.),n3(q+6.2)+.5*n3(q*2.2+2.)); vec3 n = normalize(normalize(vN)+b*.16); vec3 v = normalize(vV);
      float l = dot(n,sd)*.5+.5; float ao = clamp(max(vC.r,max(vC.g,vC.b))*1.3-.25,0.,1.); float k = smoothstep(.26,.86,l*(.52+.48*ao)); vec3 T = tc*tc; vec3 c = mix(mix(cs,cs*tc*1.05,.55)*mix(vec3(1.),tc,.45),cl*tc,k); c = mix(c, cs*tc*.98, (1.-ao)*.5); if(cand>.5){ float kk = smoothstep(.18,.80,l*(.62+.38*ao)); vec3 hi = mix(tc,vec3(1.),.46), lo = mix(tc,vec3(1.),.10)*vec3(1.03,.99,1.04); c = mix(lo,hi,kk)*mix(vec3(1.),cl,.6); c = mix(c, lo*.97, (1.-ao)*.3); } float f = pow(1.-clamp(dot(n,v),0.,1.),2.2); c += cr*mix(vec3(1.),tc,.5)*f*.26*(.4+.6*l); c += cr*.09*smoothstep(.75,1.,l); c += gl*(tc*.25+.12);
      float d = length(vV); c = mix(c, fc, smoothstep(fogN,fogF,d)*fogA); gl_FragColor = vec4(c*1.02,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
function cloudMat(o = {}) { return new THREE.ShaderMaterial({ uniforms: { cl: U.cloudL, cs: U.cloudS, cr: U.cloudR, sd: U.sunDir, fc: U.fogC, t: U.time, fogN: { value: o.near ?? 60 }, fogF: { value: o.far ?? 200 }, fogA: { value: o.amt ?? .7 }, tc: { value: o.tint ? (o.tint.isColor ? o.tint.clone() : hex(o.tint)) : hex(0xffffff) }, gl: { value: 0 }, cand: { value: o.cand ?? 0 } }, vertexColors: true, defines: { BQ: o.bq ?? '1.35' },
  vertexShader: `varying vec3 vN,vV,vW,vC; void main(){ vec4 p = vec4(position,1.); vec3 n = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix*p; n = mat3(instanceMatrix)*n;
    #endif
    vec4 w = modelMatrix*p; vW = w.xyz; vN = normalize(mat3(modelMatrix)*n); vV = cameraPosition-w.xyz; vC = color; gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: CLOUD_FRAG }); }
function puffCloud(seed, n, floor, small, cell, o = {}) { // もこもこ雲
  const R = rng(seed), l = [], wx = o.wx ?? 1.55, r0 = o.r ?? .52; for (let i = 0; i < n; i++) { const a = n > 1 ? (i / (n - 1) - .5) * 2 : 0, r = r0 * (1 - a * a * .5) * (.82 + R() * .45); l.push({ e: [a * wx, r * .55 + R() * .1, (R() - .5) * (o.wz ?? .8), r], c: 0xffffff, k: .1 }); }
  for (let i = 0; i < (o.up ?? 3); i++) l.push({ e: [(R() - .5) * wx * .8, r0 + R() * .2, (R() - .5) * .4, r0 * (.78 + R() * .26)], c: 0xffffff, k: .1 });
  const big = l.map((p) => p.e); for (let t = 0, m = 0; t < 300 && m < small; t++) { const b = big[Math.floor(R() * big.length)], a = R() * TAU, h = R() * 1.25 - .25, q = Math.sqrt(Math.max(0, 1 - h * h)), r = .13 + R() * .12, x = b[0] + Math.cos(a) * q * b[3] * .93, y = b[1] + h * b[3] * .93, z = b[2] + Math.sin(a) * q * b[3] * .93; if (y < .02 || big.some((o2) => o2 !== b && Math.hypot(x - o2[0], y - o2[1], z - o2[2]) < o2[3] * .8)) continue; l.push({ e: [x, y, z, r], c: 0xffffff, k: .05 }); m++; }
  return bakeSDF(l, [], cell, { ao: 1.0, floor });
}
const world = new THREE.Group(), actors = new THREE.Group(); scene.add(world, actors);
const cloudGeos = [], cloudLo = [], candyGeos = [], rideGeos = [], drift = [];
function buildClouds() {
  for (const [s, n] of [[2, 7], [6, 6], [15, 8]]) { cloudGeos.push(puffCloud(s, n, -.08, 24, .1)); cloudLo.push(puffCloud(s, n, -.08, 12, .16)); }
  for (const [s, n, wx] of [[21, 5, .62], [5, 4, .52], [27, 5, .56], [40, 4, .6]]) { const g = puffCloud(s, n, undefined, 9, .062, { wx, r: .36, up: 2, wz: .34 }); g.computeBoundingBox(); const c = g.boundingBox.getCenter(V3()); g.translate(-c.x, -c.y, -c.z); candyGeos.push(g); }
  for (const s of [4, 12]) rideGeos.push(puffCloud(s, 6, undefined, 16, .07, { wx: .62, r: .36, up: 0, wz: .75 }));
  const m1 = cloudMat({ near: 70, far: 230, amt: .55 }), R = rng(31); cloudLo.forEach((g, k) => { const im = new THREE.InstancedMesh(g, m1, 6); for (let i = 0; i < 6; i++) drift.push({ im, i, x: (R() * 2 - 1) * 80, y: 6 + R() * 34, z: -62 - R() * 50, s: 4 + R() * 5, v: .25 + R() * .35, r: (R() - .5) * .5 }); im.frustumCulled = false; world.add(im); });
  // 見わたすかぎりの雲の海
  const m2 = cloudMat({ near: 14, far: 105, amt: .9 }), S = rng(8), sets = [[], [], [], [], [], []];
  for (let i = 0; i < 150; i++) { const f = Math.pow(S(), .8), z = 8 - f * 100, w = 12 + (13 - z) * .62; const x = (S() * 2 - 1) * w, s = 2 + f * 5 + S() * 1.6; let y = -4.4 - s * .3 + S() * .7 - (z > -8 ? 1.6 : 0); sets[i % 3 + (z > -18 ? 0 : 3)].push([x, y, z, s, S() * TAU]); }
  sets.forEach((l, k) => { const im = new THREE.InstancedMesh(k < 3 ? cloudGeos[k] : cloudLo[k - 3], m2, l.length); l.forEach(([x, y, z, s, r], i) => { _m4.compose(V3(x, y, z), _q.setFromEuler(new THREE.Euler(0, r, 0)), V3(s, s * .8, s)); im.setMatrixAt(i, _m4); }); im.frustumCulled = false; world.add(im); });
  const pg = new THREE.PlaneGeometry(520, 340, 1, 1); pg.rotateX(-Math.PI / 2); pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12).fill(.8), 3)); const pl = new THREE.Mesh(pg, m2); pl.position.set(0, -6.2, -90); world.add(pl);
}
function updateDrift(dt) { for (const c of drift) { c.x += c.v * dt; if (c.x > 95) c.x = -95; _m4.compose(V3(c.x, c.y, c.z), _q.setFromEuler(new THREE.Euler(0, c.r, 0)), V3(c.s, c.s * .8, c.s)); c.im.setMatrixAt(c.i, _m4); c.im.instanceMatrix.needsUpdate = true; } }

// ───────────────────────── 12. 雲の上の ケーキやさん ─────────────────────────
const matFluff = plushMat({ scale: 1.1, bump: .035, rim: .9, roughness: 1, envMapIntensity: .5 });
const matGlow = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: 0xffc56a, emissiveIntensity: .25 });
const matGlaze = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .2, envMapIntensity: 1.15 });
const HOUSE = V3(-5.0, 0, -3.5); let houseG = null;
function buildStage() {
  const R = rng(12), l = [{ e: [0, -.62, -1.2, 6.6, .72, 3.6], c: 0xffffff, k: .4 }]; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + R() * .1, r = .62 + R() * .5; l.push({ e: [Math.cos(a) * 6.5, -.62 - R() * .2, -1.2 + Math.sin(a) * 3.5, r * 1.15, r * .82, r], c: 0xffffff, k: .22 }); } for (let i = 0; i < 24; i++) l.push({ e: [(R() * 2 - 1) * 5, -1.15 - R() * .7, -1.2 + (R() * 2 - 1) * 2.4, .9 + R() * .9], c: 0xffffff, k: .3 });
  for (let i = 0; i < 9; i++) { const x = -5.4 + i * 1.35 + R() * .5; l.push({ e: [x, -.02, -4.5 - R() * .3, .55 + R() * .3], c: 0xffffff, k: .2 }); }
  const g = bakeSDF(l, [], .19, { ao: .5 }), c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < c.count; i++) { const k = sstep(-2.6, -.2, p.getY(i)); const e = sstep(.55, 1, Math.max(Math.abs(p.getX(i)) / 7.2, Math.abs(p.getZ(i) + 1.2) / 4.0)); c.setXYZ(i, c.getX(i) * lerp(.86, 1, k), c.getY(i) * lerp(.80, lerp(.80, .95, e), k), c.getZ(i) * lerp(.97, lerp(.875, .97, e), k)); }
  const m = mesh(g, matFluff, false); world.add(m); lawn.build(g);
}
function buildHouse() { // クリームの屋根に いちごの えんとつ
  const g = new THREE.Group(), P = [], a = (q, c, m) => P.push(tinted(q, c, m)), box = (w, h, d, r = .06) => new THREE.RoundedBoxGeometry(w, h, d, 4, r);
  a(box(3.0, 2.3, 2.1, .2), 0xffe3bd, TRS([0, 1.1, 0])); for (let i = 0; i < 4; i++) a(box(3.06, .035, 2.16, .015), 0xf6cb95, TRS([0, .35 + i * .5, 0]));
  a(box(.94, 1.42, .1, .05), 0xd98d68, TRS([-.72, .78, 1.05])); a(box(.78, 1.26, .12, .05), 0xf7b48c, TRS([-.72, .76, 1.08])); a(new THREE.SphereGeometry(.055, 12, 10), 0xffd45e, TRS([-.45, .74, 1.17])); a(new THREE.CylinderGeometry(.2, .2, .1, 28), 0xfff6e6, TRS([-.72, 1.1, 1.12], [Math.PI / 2, 0, 0]));
  a(new THREE.TorusGeometry(.44, .075, 12, 36), 0xfffaf2, TRS([.72, 1.12, 1.07])); a(box(.9, .05, .06, .02), 0xfffaf2, TRS([.72, 1.12, 1.08])); a(box(.05, .9, .06, .02), 0xfffaf2, TRS([.72, 1.12, 1.08])); a(box(1.15, .12, .3, .05), 0xfffaf2, TRS([.72, .6, 1.14]));
  for (let i = 0; i < 5; i++) { a(new THREE.SphereGeometry(.1, 12, 10), [0xff8fa8, 0xffd45e, 0xc9a6ff, 0xff8fa8, 0xffd45e][i], TRS([.32 + i * .2, .74, 1.18])); a(new THREE.SphereGeometry(.07, 10, 8), 0x7cc96a, TRS([.42 + i * .2, .68, 1.2])); }
  a(new THREE.CylinderGeometry(.2, .23, .9, 24), 0xfff0dc, TRS([.95, 3.15, -.2])); a(new THREE.TorusGeometry(.215, .06, 10, 28), 0xff9db8, TRS([.95, 3.56, -.2], [Math.PI / 2, 0, 0]));
  g.add(mesh(merge(P), matPaint));
  { // しましまの ひさし
    const Q = [], n = 9, w = 3.2 / n; for (let i = 0; i < n; i++) { const x = -1.6 + (i + .5) * w, c = i % 2 ? 0xfffaf4 : 0xff9db8; Q.push(tinted(box(w, .05, .72, .02), c, TRS([x, 1.93, 1.32], [.42, 0, 0])), tinted(new THREE.CylinderGeometry(w / 2, w / 2, .05, 20), c, TRS([x, 1.78, 1.655], [Math.PI / 2 - .1, 0, 0]))); } g.add(mesh(merge(Q), matPaint)); }
  const roof = [{ e: [0, 2.45, 0, 1.78, .5, 1.35], c: 0xfffaf4, k: .12 }, { e: [0, 2.85, 0, 1.25, .42, .98], c: 0xfffaf4, k: .16 }, { e: [-.05, 3.18, 0, .72, .36, .6], c: 0xfffaf4, k: .14 }], R = rng(3); for (let i = 0; i < 22; i++) { const t = i / 22 * TAU, x = Math.sin(t) * 1.68, z = Math.cos(t) * 1.25; roof.push({ s: [x, 2.35, z, .25, x * 1.01, 2.2 - R() * .28, z * 1.01, .17], c: 0xfffaf4, k: .1 }); } g.add(mesh(bakeSDF(roof, [], .075, { ao: .4 }), matWhip));
  const st = decoGeo(DID.strawberry).clone(); st.applyMatrix4(TRS([-.1, 3.38, .05], [.1, 0, .12], .92)); g.add(mesh(st, matFruit)); const S = []; for (let i = 0; i < 26; i++) { const t = R() * TAU, q = .35 + R() * .6, x = Math.sin(t) * 1.7 * q, z = Math.abs(Math.cos(t)) * 1.3 * q, F = 2.45 + Math.sqrt(Math.max(0, 1 - q * q)) * .55 + (q < .7 ? .38 : .08); S.push(tinted(new THREE.CapsuleGeometry(.028, .1, 4, 8), [0xff8fa8, 0xffd45e, 0x86ccff, 0x93e2a6, 0xc9a6ff][i % 5], TRS([x, F, z], [R() * 3, R() * 3, R() * 3]))); } g.add(mesh(merge(S), matFruit, false));
  const win = tinted(new THREE.CircleGeometry(.42, 30), 0xffeeb4, TRS([.72, 1.12, 1.062])); g.add(mesh(win, matGlow, false)); g.position.copy(HOUSE); g.rotation.y = .3; world.add(g); houseG = g;
}
// できあがったケーキを かざる たな
const SHELF = V3(4.35, 0, -2.6), minis = [];
function buildShelf() {
  const P = [], a = (q, c, m) => P.push(tinted(q, c, m)); for (const [y, w] of [[.5, 2.5], [1.28, 2.1], [2.02, 1.6]]) { a(new THREE.RoundedBoxGeometry(w, .1, .72, 4, .045), 0xffe6c4, TRS([0, y, 0])); for (let i = 0; i < Math.round(w / .26); i++) a(new THREE.SphereGeometry(.075, 10, 8), 0xfffaf4, TRS([-w / 2 + .13 + i * (w - .26) / (Math.round(w / .26) - 1), y - .045, .35], [0, 0, 0], [1.3, .9, .5])); }
  for (const x of [-.86, .86]) { a(new THREE.CylinderGeometry(.055, .065, 2.3, 14), 0xff9db8, TRS([x * .84, 1.05, -.18], [0, 0, x * -.13])); } world.add((() => { const m = mesh(merge(P), matPaint); m.position.copy(SHELF); m.rotation.y = -.28; return (minis.root = m); })());
}
const MINI_POS = [[-.85, .55], [0, .55], [.85, .55], [-.68, 1.33], [0, 1.33], [.68, 1.33], [-.42, 2.07], [.42, 2.07]];
function addMini(layers, quiet) { // 作ったケーキの 小さな うつし（かたちの雲・島の雲の段には 型ぬきも のこる）
  const P = []; let y = 0; const k = 1 / 11; layers.forEach((L, i) => { const R = layR(i) * k * 1.5, h = layH(i) * k * .95, c = HUES[L.cols[0]].clone().lerp(hex(0xffffff), .12); P.push(tinted(lathe([[0, 0], [R - .012, 0], [R, .012], [R, h - .015], [R - .015, h], [0, h]], 18), c, TRS([0, y, 0]))); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; P.push(tinted(_lowG, RAIN7[(j + i) % 7], TRS([Math.sin(a) * R, y + h * .82, Math.cos(a) * R], [0, 0, 0], [.028, .034, .02]))); } if ((L.mo ?? -1) >= 0) for (const a of [-.62, 0, .62]) { const s = Math.min(.17, h * 1.25); P.push(motifF.geos[L.mo].clone().applyMatrix4(TRS([Math.sin(a) * (R + .012), y + h * .5, Math.cos(a) * (R + .012)], [0, a, 0], s))); } y += h; });
  P.push(tinted(decoGeo(DID.star), 0xffd23f, TRS([0, y + .07, 0], [0, 0, 0], .19))); const n = minis.count = (minis.count ?? -1) + 1, i = n % MINI_POS.length; if (minis[i]) { minis.root.remove(minis[i].g); minis[i].g.geometry.dispose(); } const g = mesh(merge(P), matFruit, false); g.position.set(MINI_POS[i][0], MINI_POS[i][1], .02); g.scale.setScalar(.001); minis.root.add(g); minis[i] = { g, s: new Spring(quiet ? 1 : 0, 110, 8), y, cols: layers.map((L) => L.cols[0]) }; return i;
}
// ボウル
const BOWL = V3(-2.35, .60, 1.35), bowl = new THREE.Group(); const DOUGH_Y = .56;
let dough = null;
function buildBowl() {
  const P = [tinted(lathe([[0, 0], [.55, 0], [.62, .05], [.6, .14], [.42, .22], [.4, .38], [.5, .46], [.98, .5], [1.02, .55], [.98, .6], [0, .6]], 48), 0xf2c08c)]; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; P.push(tinted(_lowG, 0xfffaf2, TRS([Math.sin(a) * 1.0, .55, Math.cos(a) * 1.0], [0, 0, 0], [.09, .055, .09]))); } const t = mesh(merge(P), matPaint); t.position.set(BOWL.x, 0, BOWL.z); world.add(t);
  const b = lathe([[0, .02], [.34, .02], [.36, .06], [.62, .2], [.8, .42], [.88, .68], [.93, .7], [.94, .74], [.9, .77], [.84, .74], [.77, .46], [.58, .25], [.3, .13], [0, .11]], 64), n = b.attributes.position.count, col = new Float32Array(n * 3), C1 = hex(0x8fe0d6), C2 = hex(0xfffdf6), C = new THREE.Color(); for (let i = 0; i < n; i++) { const y = b.attributes.position.getY(i); C.copy(C1); if (y > .665) C.copy(C2); col.set([C.r, C.g, C.b], i * 3); } b.setAttribute('color', new THREE.BufferAttribute(col, 3)); b.deleteAttribute('uv');
  const Q = [b]; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = .765, y = .37; Q.push(tinted(_lowG, 0xfffdf6, new THREE.Matrix4().compose(V3(Math.sin(a) * r, y, Math.cos(a) * r), new THREE.Quaternion().setFromUnitVectors(_z, V3(Math.sin(a) * .8, -.55, Math.cos(a) * .8).normalize()), V3(.07, .07, .02)))); }
  bowl.add(mesh(merge(Q), matGlaze)); bowl.position.copy(BOWL); actors.add(bowl);
  const dl = [{ e: [0, 0, 0, .74, .42, .74], c: 0xffffff, k: .12 }], R = rng(7); for (let i = 0; i < 13; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / 13); dl.push({ e: [Math.cos(a) * q * .55, .24 + .2 * (1 - q * q), Math.sin(a) * q * .55, .24 + R() * .07], c: 0xffffff, k: .07 }); }
  const g = bakeSDF(dl, [], .055, { ao: .5 }), p = g.attributes.position, m = new Float32Array(p.count), uv = new Float32Array(p.count * 2); g.setAttribute('aM', new THREE.BufferAttribute(m, 1)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  dough = { m: mesh(g, cakeMat()), s: new Spring(0, 120, 9), jig: new Spring(0, 160, 7), v: 0, rot: 0, rotV: 0 }; dough.m.position.y = DOUGH_Y; bowl.add(dough.m); dough.u = dough.m.material.userData.u; dough.u.sd.value = 2; dough.c = [hex(0xffffff), hex(0xffffff), hex(0xffffff)];
}
// ───────────────────────── 13. ひつじの パティシエ ─────────────────────────
const BAKER_Y = .82;
class Baker {
  constructor() {
    const a = this.a = new Animal('sheep', actors); a.s = 1.42; a.pos.set(-2.6, BAKER_Y, -.1); a.gy0 = BAKER_Y; a.yawT = a.yaw = .22;
    const hat = this.hat = new THREE.Group(), l = [{ s: [0, .02, 0, .3, 0, .22, 0, .315], c: 0xfffdf8, k: .05 }]; for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; l.push({ e: [Math.sin(t) * .25, .5 + (i % 2) * .05, Math.cos(t) * .25, .24], c: 0xfffdf8, k: .06 }); } l.push({ e: [0, .6, 0, .3], c: 0xfffdf8, k: .06 }); hat.add(mesh(bakeSDF(l, [{ e: [0, .1, 0, .5, .075, .5], c: 0xff9db8, soft: .015 }], .04, { ao: .5 }), matPlush)); hat.position.set(.02, .83, -.03); hat.rotation.set(-.08, 0, -.12); a.head.add(hat); this.hs = new Spring(0, 120, 6);
    const sc = [tinted(new THREE.TorusGeometry(.265, .075, 12, 30), 0xff7f9f, TRS([0, .47, .02], [Math.PI / 2 + .1, 0, 0], [1.05, 1, .9])), tinted(new THREE.ConeGeometry(.11, .24, 4), 0xff7f9f, TRS([.07, .33, .3], [.5, .4, .35], [1, 1, .4])), tinted(new THREE.ConeGeometry(.11, .24, 4), 0xff8fac, TRS([-.07, .33, .3], [.5, -.4, -.35], [1, 1, .4])), tinted(_eyeG, 0xff9db8, TRS([0, .44, .3], [0, 0, 0], [.07, .065, .06]))]; a.bod.add(mesh(merge(sc), matPaint));
    const w = this.whisk = new THREE.Group(), W0 = [cyl(.04, .05, .42, 0xff9db8, [0, .12, 0], [0, 0, 0], 14), ball(.055, 0xffd45e, [0, .34, 0])]; const M = []; for (let k = 0; k < 5; k++) { const t = k / 5 * Math.PI, c = Math.cos(t), s = Math.sin(t), pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, q = Math.sin(u * Math.PI), y = -.08 - (1 - Math.abs(u - .5) * 2) * .52; pts.push([c * (u - .5) * 2 * -.21 * Math.pow(q, .35), y, s * (u - .5) * 2 * -.21 * Math.pow(q, .35)]); } M.push(tube(pts, .0135, 0xe8edf6, 26)); } w.add(mesh(merge(W0), matPaint), mesh(merge(M), matGold)); actors.add(w);
    this.stirT = 0; this.stir = 0; this.cheer = 0; this.t = 0; this.toss = 0; this.point = 0;
    const st = mesh(puffCloud(5, 5, undefined, 8, .1, { wx: .55, r: .42, up: 0, wz: .7 }), matFluff); st.position.set(-2.6, .14, -.15); st.scale.set(1.3, 1.15, 1.2); world.add(st);
  }
  update(dt, time, look) {
    const a = this.a; this.t += dt; this.stir = Math.max(0, this.stir - dt); this.cheer = Math.max(0, this.cheer - dt); this.toss = Math.max(0, this.toss - dt * 1.7); this.point = damp(this.point, 0, 1, dt);
    const s = this.stir > 0 ? 1 : 0; this.stirT += dt * (s ? 9 : 0); const t = a.t; a.pos.y = BAKER_Y + a.gy;
    if (this.cheer > 0) { t.al = t.ar = 2.55 + Math.sin(this.t * 13) * .28; t.alx = t.arx = 0; } else if (this.toss > 0) { t.ar = 1.1; t.arx = -2.2 * Math.sin((1 - this.toss) * Math.PI); t.al = .5; } else if (s) { t.ar = .22 + Math.sin(this.stirT) * .2; t.arx = -1.02 + Math.cos(this.stirT) * .18; t.al = .3; t.alx = -.95; } else { t.ar = .35 + Math.sin(time * 1.6) * .06; t.arx = -.95; t.al = .32; t.alx = -.25; }
    if (look) a.lookAt(look, .8); else a.lookAt(null); a.update(dt, time); const h = clamp(this.hs.step(0, dt) - a.hopV * .02, -.35, .35); this.hat.scale.set(1 - h * .3, 1 + h * .6, 1 - h * .3); this.hat.rotation.z = -.12 + h * .3;
    const p = _bk; a.pawWorld(1, p); this.whisk.position.copy(p).add(_a.set(.02, .1, .14)); const up = this.cheer > 0 || this.toss > .3; this.wr = damp(this.wr ?? 0, up ? 1 : 0, 10, dt); this.whisk.rotation.set(lerp(-.42 + (s ? Math.cos(this.stirT) * .2 : 0), -.1, this.wr), 0, lerp(-.15 + (s ? Math.sin(this.stirT) * .22 : 0), Math.PI - .25, this.wr)); this.whisk.scale.setScalar(1.3);
  }
}
const _bk = V3(), _a = V3(), _b = V3(), _c = V3();

// ───────────────────────── 14. 遠くの島々（高い段ほど 遠い島から 見つけてもらえる） ─────────────────────────
const ISLES = [
  { id: 'meadow', p: V3(-13.5, 2.6, -33), s: 1.25, tint: 0xffffff, sp: ['rabbit', 'bear', 'cat', 'dog', 'fox', 'pig', 'mouse', 'tanuki'], gift: ['strawberry', 'cherry', 'flower', 'cookie', 'raspberry'] },
  { id: 'tropic', p: V3(14.5, 4.6, -38), s: 1.3, tint: 0xffe9b8, sp: ['frog', 'lion', 'koala', 'giraffe', 'hippo'], gift: ['banana', 'orange', 'kiwi', 'donut'] },
  { id: 'snow', p: V3(-19, 11.5, -48), s: 1.45, tint: 0xcfeaff, sp: ['penguin', 'polar', 'panda'], gift: ['blueberry', 'cream', 'gummy', 'macaron'] },
  { id: 'flower', p: V3(20.5, 13.5, -54), s: 1.5, tint: 0xffd0e4, sp: ['chick', 'elephant', 'dragon'], gift: ['peach', 'grape', 'lollipop', 'ribbon'] },
  { id: 'moon', p: V3(-6.5, 17.2, -64), s: 1.6, tint: 0xe2d2ff, sp: ['unicorn', 'moonrabbit', 'owl'], gift: ['star', 'moon', 'candle', 'candy', 'heart'] },
];
function buildIsles() {
  const rock = (c1, c2, R) => { const l = [{ e: [0, -.35, 0, 2.5, .55, 2.0], c: c1, k: .25 }]; for (let i = 0; i < 9; i++) { const a = R() * TAU, q = R() * 1.4; l.push({ s: [Math.cos(a) * q, -.7, Math.sin(a) * q * .8, .75 - q * .2, Math.cos(a) * q * .5, -1.4 - (1.5 - q) * .9, Math.sin(a) * q * .4, .12], c: c2, k: .3 }); } return l; };
  const tree = (x, z, s, c, l, tr = 0xb98058) => { l.push({ s: [x, 0, z, .09 * s, x, .6 * s, z, .07 * s], c: tr, k: .03 }, { e: [x, 1.0 * s, z, .48 * s], c, k: .06 }, { e: [x + .3 * s, .8 * s, z, .32 * s], c, k: .06 }, { e: [x - .3 * s, .84 * s, z + .05, .34 * s], c, k: .06 }); };
  const mk = [
    (R) => { const l = [...rock(0x9fdc84, 0xd8a985, R), { e: [-.7, .1, -.3, 1.1, .55, .8], c: 0x8fd27a, k: .3 }]; tree(.9, .3, .9, 0x6fc07a, l); tree(1.6, -.4, .75, 0xffa8c4, l); tree(-1.7, .3, .7, 0x7ecb80, l); l.push({ e: [-.5, .75, .35, .42, .36, .36], c: 0xfff1da, k: .02 }, { e: [-.5, 1.12, .35, .52, .26, .46], c: 0xff9d8a, k: .03 }); return l; },
    (R) => { const l = [...rock(0xffe6ae, 0xe2b58c, R), { e: [.3, -.08, .4, 1.5, .24, 1.1], c: 0x8fd9ee, k: .05 }]; for (const [x, z, s] of [[-1.1, 0, 1.2], [-1.6, .5, .9], [1.7, -.3, 1]]) { l.push({ s: [x, 0, z, .11 * s, x + .25 * s, 1.5 * s, z, .08 * s], c: 0xc99a6c, k: .03 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; l.push({ s: [x + .25 * s, 1.5 * s, z, .1 * s, x + .25 * s + Math.cos(a) * .7 * s, 1.35 * s, z + Math.sin(a) * .7 * s, .05 * s], c: 0x5fc27e, k: .04 }); } } return l; },
    (R) => { const l = [...rock(0xffffff, 0xb9d4f2, R), { e: [-.4, .2, -.4, 1.3, 1.0, .8], c: 0xffffff, k: .3 }]; for (const [x, z, s] of [[1.2, .2, 1], [1.8, -.3, .75], [-1.8, .3, .8]]) for (let i = 0; i < 3; i++) l.push({ s: [x, (.3 + i * .38) * s, z, (.5 - i * .12) * s, x, (.75 + i * .38) * s, z, .06 * s], c: i % 2 ? 0xffffff : 0x9fd8d0, k: .05 }); l.push({ e: [.35, .3, .9, .42, .34, .36], c: 0xe6f4ff, k: .02 }, { e: [.35, .22, 1.22, .16, .2, .12], c: 0x7fa6d8, k: .02 }); return l; },
    (R) => { const l = [...rock(0xffd3e6, 0xd6a6d8, R)]; for (const [x, z, h, c] of [[0, -.1, 1.5, 0xfff4f8], [-.62, .1, 1.05, 0xffeaf4], [.62, .1, 1.1, 0xffeaf4]]) l.push({ s: [x, 0, z, .34, x, h, z, .3], c, k: .04 }, { s: [x, h + .22, z, .4, x, h + .85, z, .03], c: 0xff94b8, k: .03 }); for (const [x, z, c] of [[-1.6, .4, 0xffc35a], [1.55, .3, 0xc6a2ff], [1.0, .9, 0xff8fae], [-1.0, .95, 0x8fd4ff]]) { l.push({ s: [x, 0, z, .05, x, .55, z, .05], c: 0x7ecb80, k: .02 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; l.push({ e: [x + Math.cos(a) * .22, .65 + Math.sin(a) * .22, z, .16, .16, .1], c, k: .02 }); } l.push({ e: [x, .65, z + .06, .13], c: 0xffe88a, k: .02 }); } return l; },
    () => { const l = []; for (let k = 0; k < 14; k++) { const u = k / 14, u2 = (k + 1) / 14, a = (u) => lerp(-2.25, 2.25, u) + Math.PI - .5, w = (q) => .12 + .78 * Math.pow(Math.sin(q * Math.PI), .75); l.push({ s: [Math.cos(a(u)) * 2.0, Math.sin(a(u)) * 2.0, 0, w(u), Math.cos(a(u2)) * 2.0, Math.sin(a(u2)) * 2.0, 0, w(u2)], c: 0xffe9a0, k: .2 }); } return l; },
  ];
  ISLES.forEach((o, i) => { const R = rng(40 + i), g = new THREE.Group(); const m = mesh(bakeSDF(mk[i](R), i === 4 ? [{ e: [-1.7, .1, .7, .4, .3, .5], c: 0xffc9a0, soft: .15, a: .7 }] : [], i === 4 ? .15 : .1, { ao: .6 }), i === 4 ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, emissive: 0xffd98a, emissiveIntensity: .35 }) : plushMat({ scale: .8, bump: .02, rim: .5 }), false); m.receiveShadow = false; g.add(m);
    if (i === 4) { const F = m.geometry.userData.F, f = []; for (const [x, y] of [[-1.95, .55], [-1.35, .5]]) f.push(arcOnSurf(F, [[x - .16, y + .02], [x, y - .1], [x + .16, y + .02]], .035, 0x8a6a5a, .01)); f.push(arcOnSurf(F, [[-1.8, .05], [-1.62, -.06], [-1.44, .05]], .03, 0x8a6a5a, .01)); g.add(mesh(merge(f), matPaint, false)); }
    else { const c = new THREE.Mesh(cloudLo[i % 3], cloudMat({ near: 40, far: 200, amt: .5 })); c.position.set(0, -1.55, .7); c.scale.set(1.5, .9, 1.1); g.add(c); }
    g.position.copy(o.p); g.scale.setScalar(o.s); world.add(g); o.g = g; o.gl = 0; o.sp0 = shuffle([...o.sp]); o.k = 0; });
}

// ───────────────────────── 15. 星の かざりひも（来てくれた動物が 1つずつ のこしていく） ─────────────────────────
const garland = { pts: [], n: 0, s: [], who: [], im: null, max: 48 };
const POLE = V3(6.0, 0, -3.3);
function garlandPos(i, out) { const row = Math.floor(i / 24) % 2, u = ((i % 24) + .5 + row * .0) / 24, A = _b.set(HOUSE.x + 1.2, 3.75, HOUSE.z), B = _c.set(POLE.x, 4.5, POLE.z); out.lerpVectors(A, B, u); out.y -= Math.sin(u * Math.PI) * (row ? 1.55 : .8); return out; }
function buildGarland() {
  const P = []; for (let r = 0; r < 2; r++) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, A = V3(HOUSE.x + 1.2, 3.75, HOUSE.z), B = V3(POLE.x, 4.5, POLE.z); const p = A.lerp(B, u); p.y -= Math.sin(u * Math.PI) * (r ? 1.55 : .8) - .1; pts.push(p); } P.push(tinted(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .014, 5), 0xfff4e4)); }
  const st = []; for (let k = 0; k <= 60; k++) { const u = k / 60, a = u * TAU * 7; st.push(V3(POLE.x + Math.cos(a) * .115, u * 4.5, POLE.z + Math.sin(a) * .115)); } P.push(tinted(new THREE.CylinderGeometry(.11, .12, 4.6, 18), 0xfffaf4, TRS([POLE.x, 2.25, POLE.z])), tinted(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(st), 220, .038, 6), 0xff8fa8), tinted(new THREE.SphereGeometry(.21, 18, 14), 0xffd45e, TRS([POLE.x, 4.62, POLE.z]))); world.add(mesh(merge(P), matPaint, false));
  const g = decoGeo(DID.star), im = garland.im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .3, emissive: 0xffb63a, emissiveIntensity: .35, envMapIntensity: 1.2, color: 0xffd23f }), garland.max); im.count = 0; im.frustumCulled = false; world.add(im); garland.mat = im.material;
}
function addGarland() { const i = garland.n++ % garland.max; garland.s[i] = new Spring(0, 120, 8); return i; }
function updateGarland(dt, time) { const im = garland.im; im.count = garland.s.length; im.visible = im.count > 0; for (let i = 0; i < garland.s.length; i++) { const s = garland.s[i]; if (!s) continue; const k = Math.max(.001, s.step(1, dt)); garlandPos(i, _a); _a.y -= .16; _m4.compose(_a, _q.setFromEuler(_eu.set(0, Math.sin(time * .8 + i) * .4, Math.sin(time * 1.1 + i * 1.7) * .16)), _s.set(.34 * k, .34 * k, .34 * k)); im.setMatrixAt(i, _m4); } im.instanceMatrix.needsUpdate = true; garland.mat.emissiveIntensity = .3 + pal.night * (.55 + .18 * Math.sin(time * 2)); matGlow.emissiveIntensity = .2 + pal.night * 1.2; }
const _eu = new THREE.Euler();

// ───────────────────────── 16. 虹の川：空から おりてきて クリームになる ─────────────────────────
const river = { m: null, u: null, on: false, a: 0 };
function buildRiver() {
  const m = new THREE.MeshStandardMaterial({ roughness: .22, envMapIntensity: 1.0, side: THREE.DoubleSide, transparent: true }), u = river.u = m.userData.u = { g0: { value: 0 }, g1: { value: 0 }, t: U.time, al: { value: 1 } }; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec2 aR; varying vec2 vR;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\n vR = aR;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec2 vR; uniform float g0,g1,t,al; ${RAIN_GLSL}\n#include <common>`).replace('#include <color_fragment>', `#include <color_fragment>\n { float e = g1 + .004*sin(vR.y*9.+t*5.); if(vR.x>e||vR.x<g0-.02) discard; float y = vR.y*.5+.5; float w = y + .018*sin(vR.x*46.-t*4.)*smoothstep(.2,1.,vR.x); float i = clamp(floor(w*7.),0.,6.); diffuseColor.rgb = rain7((w*6.98+.0)/7.); float fl = sin(vR.x*110.-t*9.+vR.y*2.)*.5+.5; diffuseColor.rgb *= .94+.12*fl*smoothstep(.3,1.,vR.x); float far = 1.-smoothstep(.1,.75,vR.x); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), far*.22); diffuseColor.a = al*mix(1.,.72,far)*smoothstep(0.,.05,vR.x); }`)
      .replace('#include <opaque_fragment>', '{ outgoingLight += diffuseColor.rgb*(.22+.12*(1.-vR.x)); }\n#include <opaque_fragment>'); };
  river.N = 110; river.K = 14; const n = (river.N + 1) * (river.K + 1), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const aR = new Float32Array(n * 2), idx = []; for (let i = 0; i <= river.N; i++) for (let k = 0; k <= river.K; k++) { const q = i * (river.K + 1) + k; aR[q * 2] = i / river.N; aR[q * 2 + 1] = Math.cos(k / river.K * TAU); if (i < river.N && k < river.K) idx.push(q, q + 1, q + river.K + 1, q + 1, q + river.K + 2, q + river.K + 1); } g.setAttribute('aR', new THREE.BufferAttribute(aR, 2)); g.setIndex(idx);
  river.m = new THREE.Mesh(g, m); river.m.frustumCulled = false; river.m.visible = false; river.m.renderOrder = 3; scene.add(river.m);
}
let arch = null; function buildArch() { // お祭りのあいだ、うしろに かかる 大きな虹
  const t = canvasTex(cv(256, 4, (g) => { const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); RAIN7.slice().reverse().forEach((c, i) => q.addColorStop(.1 + i * .133, '#' + hex(c).getHexString())); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 4); }));
  const g = new THREE.RingGeometry(13.4, 18.6, 96, 1, 0, Math.PI), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 13.4) / 5.2, .5); arch = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); arch.visible = false; arch.renderOrder = -1; scene.add(arch); }
function updateArch(dt, on) { const m = arch.material; m.opacity = damp(m.opacity, on ? .62 : 0, on ? .9 : 1.6, dt); arch.visible = m.opacity > .01; if (!arch.visible) return; const s = (viewD + 52) / 72; arch.position.set(.4, viewCy - .12 * 52 - 9.4 * s + 1.2, -52); arch.scale.setScalar(s * (1.06 + .0 * dt)); }
function shapeRiver(end) { // 空の端 → 大きな弧 → ケーキの真上 → まっすぐ下へ
  const e = end, vt = (z, k) => viewCy - .12 * -z * 1 + (viewD - z) * .268 * k, C = new THREE.CatmullRomCurve3([V3(37, -9, -70), V3(32, vt(-66, .42), -66), V3(20, vt(-56, .84), -56), V3(4, vt(-42, .90), -42), V3(-6.6, vt(-26, .76), -26), V3(-7.3, vt(-13, .56), -13), V3(-4.7, vt(-5, .60), -5), V3(e.x - 1.25, e.y + 2.75, -1.3), V3(e.x - .12, e.y + 2.3, -.1), V3(e.x, e.y + 1.2, 0), V3(e.x, e.y, 0)], false, 'centripetal'), P = river.m.geometry.attributes.position, Nn = river.m.geometry.attributes.normal, T = V3(), S = V3(), B = V3(), p = V3(), v = V3(); river.C = C;
  for (let i = 0; i <= river.N; i++) { const t = i / river.N; C.getPointAt(t, p); C.getTangentAt(t, T); v.copy(camera.position).sub(p).normalize(); S.crossVectors(T, v).normalize(); B.crossVectors(S, T).normalize(); const w = lerp(3.6, .24, Math.pow(sstep(0, .93, t), .72)), th = lerp(.25, .22, t); const flare = 1 + 1.1 * sstep(.965, 1, t); for (let k = 0; k <= river.K; k++) { const a = k / river.K * TAU, c = Math.cos(a), s = Math.sin(a), q = i * (river.K + 1) + k; P.setXYZ(q, p.x + (S.x * c * w + B.x * s * th) * flare, p.y + (S.y * c * w + B.y * s * th) * flare, p.z + (S.z * c * w + B.z * s * th) * flare); v.set(S.x * c * th + B.x * s * w, S.y * c * th + B.y * s * w, S.z * c * th + B.z * s * w).normalize(); Nn.setXYZ(q, v.x, v.y, v.z); v.copy(camera.position).sub(p).normalize(); } }
  P.needsUpdate = Nn.needsUpdate = true;
}

// ───────────────────────── 17. きらきら・手・足もとの光 ─────────────────────────
const dotTex = canvasTex(cv(512, 128, (g) => {
  const q = g.createRadialGradient(64, 64, 0, 64, 64, 60); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  g.save(); g.translate(192, 64); g.scale(56, 56); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + (i % 2 ? 0 : 0)) / 8 * TAU, r = i % 2 ? .2 : 1; const t = (i + .5) / 8 * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); void t; } g.fill(); g.restore();
  g.save(); g.translate(320, 66); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 42); g.bezierCurveTo(-62, 0, -46, -46, -20, -44); g.bezierCurveTo(-6, -43, 0, -32, 0, -24); g.bezierCurveTo(0, -32, 6, -43, 20, -44); g.bezierCurveTo(46, -46, 62, 0, 0, 42); g.fill(); g.restore();
  g.save(); g.translate(448, 66); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 24 : 52; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#fff'; g.closePath(); g.stroke(); g.fill(); g.restore();
}), false);
class Particles {
  constructor(n = 420) { this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(); this.P = new Float32Array(n * 3); this.C = new Float32Array(n * 4); this.D = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aC', new THREE.BufferAttribute(this.C, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aD', new THREE.BufferAttribute(this.D, 3).setUsage(THREE.DynamicDrawUsage)); this.L = Array.from({ length: n }, () => ({ life: 0 }));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: dotTex }, sc: { value: 1 } }, vertexShader: 'attribute vec4 aC; attribute vec3 aD; varying vec4 c; varying vec2 d; uniform float sc; void main(){ c=aC; d=aD.yz; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(240.,aD.x*sc/-m.z); }',
      fragmentShader: 'varying vec4 c; varying vec2 d; uniform sampler2D map; void main(){ if(c.a<.004) discard; vec2 p=gl_PointCoord-.5; float s=sin(d.y),o=cos(d.y); p=vec2(p.x*o-p.y*s,p.x*s+p.y*o); if(max(abs(p.x),abs(p.y))>.49) discard; vec4 t=texture2D(map,vec2((p.x+.5+d.x)*.25,.5-p.y)); gl_FragColor=vec4(c.rgb,c.a*t.a); \n#include <colorspace_fragment>\n }' }); this.m = new THREE.Points(g, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 8; scene.add(this.m); }
  add(p, v, o = {}) { const k = this.i = (this.i + 1) % this.n, q = this.L[k]; Object.assign(q, { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, life: o.life ?? 1, max: o.life ?? 1, s: o.size ?? .2, type: o.type ?? 0, rot: rr(0, 6), vr: rr(-2, 2) * (o.spin ?? 1), g: o.g ?? 0, dr: o.drag ?? 1.2, a: o.a ?? 1, fl: o.flutter ?? 0, c: o.color ? (o.color.isColor ? o.color : hex(o.color)) : hex(0xffffff), grow: o.grow ?? 0 }); }
  update(dt, time) { this.mat.uniforms.sc.value = H * quality.dpr / (2 * Math.tan(camera.fov * Math.PI / 360)); for (let k = 0; k < this.n; k++) { const q = this.L[k]; if (q.life <= 0) { this.C[k * 4 + 3] = 0; continue; } q.life -= dt; const e = Math.exp(-q.dr * dt); q.vx *= e; q.vy = q.vy * e - q.g * dt; q.vz *= e; q.x += (q.vx + Math.sin(time * 2.4 + k) * q.fl) * dt; q.y += q.vy * dt; q.z += (q.vz + Math.cos(time * 2 + k) * q.fl) * dt; q.rot += q.vr * dt; const t = 1 - q.life / q.max, a = Math.min(1, t * 9) * (1 - sstep(.55, 1, t)) * q.a; this.P.set([q.x, q.y, q.z], k * 3); this.C.set([q.c.r, q.c.g, q.c.b, Math.max(0, a)], k * 4); this.D.set([q.s * (1 + q.grow * t), q.type, q.rot], k * 3); } this.g.attributes.position.needsUpdate = this.g.attributes.aC.needsUpdate = this.g.attributes.aD.needsUpdate = true; }
  burst(p, n, o = {}) { const cs = o.colors || [0xffffff, 0xfff0a8, 0xffc2d8]; for (let i = 0; i < n; i++) { const a = rnd() * TAU, b = Math.acos(rr(-1, 1)), v = (o.v ?? 1.6) * rr(.5, 1), r = o.r ?? 0, d = V3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a) * .6); this.add(V3(p.x + d.x * r, p.y + d.y * r, p.z + d.z * r + (o.dz ?? 0)), d.multiplyScalar(v), { type: pick(o.types || [1]), size: rr(.12, .26) * (o.size ?? 1), life: rr(.7, 1.3) * (o.life ?? 1), color: pick(cs), g: o.g ?? .3, flutter: o.flutter ?? .1, drag: o.drag ?? 1.8 }); } }
}
const fx = new Particles();
const handTex = canvasTex(cv(256, 256, (g) => { // 白い手ぶくろの指さし
  g.translate(128, 128); g.lineJoin = g.lineCap = 'round'; const path = () => { g.beginPath(); g.moveTo(-22, 96); g.quadraticCurveTo(-34, 70, -56, 44); g.quadraticCurveTo(-74, 20, -58, 12); g.quadraticCurveTo(-44, 6, -26, 26); g.lineTo(-26, -78); g.quadraticCurveTo(-24, -98, -8, -98); g.quadraticCurveTo(8, -98, 10, -78); g.lineTo(12, -20); g.quadraticCurveTo(22, -34, 36, -22); g.quadraticCurveTo(44, -16, 42, -8); g.quadraticCurveTo(56, -16, 64, -4); g.quadraticCurveTo(68, 4, 66, 12); g.quadraticCurveTo(82, 8, 84, 26); g.quadraticCurveTo(86, 66, 62, 96); g.closePath(); };
  g.shadowColor = 'rgba(70,50,110,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 7; path(); g.fillStyle = '#fff'; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#8b7bb5'; g.lineWidth = 6; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#c9bfe2'; for (const [a, b, c, d] of [[14, -14, 16, 14], [42, -4, 42, 18], [64, 14, 63, 32]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.fillStyle = '#ff8fa3'; g.strokeStyle = '#8b7bb5'; g.lineWidth = 6; g.beginPath(); g.roundRect ? g.roundRect(-30, 92, 100, 24, 10) : g.rect(-30, 92, 100, 24); g.fill(); g.stroke();
}));
const hand = new THREE.Sprite(new THREE.SpriteMaterial({ map: handTex, depthTest: false, transparent: true, opacity: 0, toneMapped: false, fog: false })); hand.center.set(.46, .88); hand.renderOrder = 60; hand.visible = false; scene.add(hand);
const blobTex = canvasTex(cv(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.5, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }), false);
const haloM = (c) => new THREE.SpriteMaterial({ map: blobTex, color: c, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending });
