// 大地。丘・畑・村・風車・海。上から見おろした時にいちばん美しくなるように、畑や道を絵として描いてから地形に貼る。
import * as THREE from 'three';
import { baked } from './store.js';
import { E, C, Q, skin, Parts } from './sdf.js';
import { GLSL_NOISE, clamp, fbm, lch, mix, noise3, rng, sat, smooth, PI, TAU } from './util.js';
import { AIR, AIR_U, air, box, lathe, merge, parts, softMat, toGeo } from './kit.js';

const V3 = THREE.Vector3, X0 = -256, Z0 = -400, WX = 512, WZ = 430, SEA = -10.6;
const css = (L, C, H, a = 1) => `oklch(${L} ${C} ${H} / ${a})`;
const coast = x => -176 + 14 * Math.sin(x * .025) + 8 * Math.sin(x * .061 + 1) - 26 * smooth(60, 150, Math.abs(x));
const river = z => 46 + 20 * Math.sin(z * .032 + .4) + 7 * Math.sin(z * .083);
const path = z => 2.5 * Math.sin(z * .11) + smooth(-20, -76, z) * -16;
export function height(x, z) {
  const r = Math.hypot(x * .92, z > 0 ? z * .42 : z), hill = Math.exp(-((Math.max(0, r - 5) / 25) ** 2));
  let h = -9.2 * (1 - hill) + fbm(x * .022 + 3, 0, z * .022, 3) * 3.2 * smooth(24, 60, r);
  h += smooth(120, 215, Math.abs(x)) * (16 + 20 * (noise3(x * .013, 3, z * .013) + .6)) * smooth(-300, -150, z);
  h -= 1.6 * smooth(7, 2, Math.abs(x - river(z))) * smooth(20, 45, r);
  const c = z - coast(x); if (c < 26) h = mix(-15, h, smooth(-14, 26, c)) - (c < 8 ? .0 : 0);
  h += fbm(x * .16, 1, z * .16, 2) * .22; return h;
}

// 花のひとふさ：少しずつ向きの違う花びら5枚
function tuft(P, q, n, w, col, r) {
  const N = new V3(...n), U = new V3(r() - .5, r() - .5, r() - .5).cross(N).normalize(), W = new V3().crossVectors(N, U), o = P.pos.length / 3, a0 = r() * TAU; const put = (a, d, h) => { const c = Math.cos(a) * d, s = Math.sin(a) * d; P.pos.push(q[0] + U.x * c + W.x * s + N.x * h, q[1] + U.y * c + W.y * s + N.y * h, q[2] + U.z * c + W.z * s + N.z * h); const m = new V3().copy(N).addScaledVector(U, c / w * .45).addScaledVector(W, s / w * .45).normalize(); P.nor.push(m.x, m.y, m.z); P.vert(col, 0, 0, .3); };
  put(0, 0, w * .12); for (let i = 0; i < 10; i++) put(a0 + i / 10 * TAU, i % 2 ? w * .55 : w, i % 2 ? w * .1 : w * .42); for (let i = 0; i < 10; i++) P.idx.push(o, o + 1 + i, o + 1 + (i + 1) % 10);
}

export class Land {
  constructor(scene, sky, renderer) { this.scene = scene; this.sky = sky; this.shared = sky.shared; this.renderer = renderer; this.g = new THREE.Group(); scene.add(this.g); this.spin = 0; this.r = rng(20); this.shadows = []; }
  h(x, z) { return height(x, z); }

  // ---- 1. 植える場所を決める ----
  plan() {
    const r = this.r, T = this.trees = [], far = (x, z, d) => T.every(t => Math.hypot(t.x - x, t.z - z) > d), put = (x, z, s, k) => T.push({ x, z, s, k, y: height(x, z) - .1 });
    this.houses = [[-24, -70], [-17, -66], [-9, -67], [-28, -78], [-20, -77], [-11, -76], [-3, -73], [-26, -87], [-17, -88], [-8, -86], [0, -83], [-33, -70], [-36, -82], [4, -92], [-13, -97], [-23, -98], [70, -58], [76, -64], [82, -122], [88, -116], [-78, -52], [-84, -58], [-70, -140], [-63, -144], [-56, -140], [24, -146], [31, -150], [18, -152]].map(([x, z], i) => ({ x, z, y: height(x, z), s: 2.1 + r() * .7, a: (r() - .5) * 1.1, k: i % 4 }));
    this.mills = [[20, -34, 1.25], [-52, -40, 1.05], [66, -88, 1.3], [-96, -112, 1.25], [-2, -128, 1.1]];
    for (const [x, z, s] of [[-11.5, -9, 1.0], [-15, -5, .8], [12.5, -10, .9], [16, -7.5, 1.05], [-17, -14, 1.1], [19, -15, 1.1], [14, 1, .72], [-14.5, 3, .7]]) put(x, z, s, r() < .4 ? 1 : 0);
    const free = (x, z) => this.houses.every(h => Math.hypot(h.x - x, h.z - z) > 4.5) && this.mills.every(m => Math.hypot(m[0] - x, m[1] - z) > 6) && Math.abs(x - river(z)) > 6 && Math.abs(x - path(z)) > 3.4 && z - coast(x) > 16;
    for (let i = 0; i < 420 && T.length < 150; i++) { const z = -22 - r() * 150, x = (r() - .5) * 260, n = noise3(x * .04, 9, z * .04); if (n > .02 && free(x, z) && far(x, z, 2.9)) put(x, z, .85 + r() * .8, n > .3 ? 2 : r() < .34 ? 1 : 0); }
    for (let i = 0; i < 160 && T.length < 235; i++) { const z = -30 - r() * 140, x = river(z) + (r() < .5 ? -1 : 1) * (6.4 + r() * 2); if (z - coast(x) > 12 && far(x, z, 3)) put(x, z, .9 + r() * .5, 1); }
    for (let i = 0; i < 240 && T.length < 330; i++) { const x = (r() < .5 ? -1 : 1) * (115 + r() * 90), z = -40 - r() * 190; if (z - coast(x) > 10 && far(x, z, 3.6)) put(x, z, 1.2 + r() * 1.1, r() < .2 ? 0 : 2); }
  }

  // ---- 2. 地面の絵 ----
  paint() {
    const S = 2048, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), r = rng(5); c.setTransform(S / WX, 0, 0, S / WZ, -X0 * S / WX, -Z0 * S / WZ);
    c.fillStyle = css(.76, .125, 128); c.fillRect(X0, Z0, WX, WZ);
    for (let i = 0; i < 1500; i++) { const x = X0 + r() * WX, z = Z0 + r() * WZ, q = 3 + r() * 15, g = c.createRadialGradient(x, z, 0, x, z, q), k = r(), col = k < .4 ? [.68, .13, 135] : k < .8 ? [.82, .13, 116] : [.72, .1, 150]; g.addColorStop(0, css(...col, .32)); g.addColorStop(1, css(...col, 0)); c.fillStyle = g; c.fillRect(x - q, z - q, q * 2, q * 2); }
    // 畑のつぎはぎ
    const pal = [[.86, .16, 100], [.8, .15, 122], [.7, .13, 138], [.9, .09, 95], [.66, .1, 60], [.75, .14, 130], [.82, .12, 310]], tul = [[.66, .2, 25], [.82, .13, 355], [.9, .15, 95], [.96, .02, 90], [.62, .17, 330], [.76, .17, 55]];
    c.save(); c.rotate(-.2);
    for (let a = -14; a < 15; a++) for (let b = 0; b < 12; b++) {
      const w = 17, h = 11.5, x = a * w + (b % 2) * 5, z = -36 - b * h, C1 = Math.cos(-.2), S1 = Math.sin(-.2), wx = (x + w / 2) * C1 - (z - h / 2) * S1, wz = (x + w / 2) * S1 + (z - h / 2) * C1;
      if (Math.abs(wx - river(wz)) < 15 || wz - coast(wx) < 24 || Math.abs(wx) > 150 || Math.hypot(wx + 16, wz + 82) < 29 || noise3(wx * .02, 5, wz * .02) > .3 || r() < .1) continue;
      const col = pal[r() * pal.length | 0], mw = w - 1.3, mh = h - 1.3, near = Math.hypot(wx - 34, wz + 62) < 34 || Math.hypot(wx + 58, wz + 74) < 27 || Math.hypot(wx + 2, wz + 136) < 20; c.save(); c.beginPath(); c.roundRect(x, z - mh, mw, mh, 1.3); c.clip();
      c.fillStyle = css(...col); c.fillRect(x, z - mh, mw, mh);
      if (near) { const o = r() * 6 | 0; for (let i = 0; i < 9; i++) { c.fillStyle = css(...tul[(o + i) % 6]); c.fillRect(x, z - mh + i * mh / 9, mw, mh / 9 * .8); c.fillStyle = css(.62, .13, 140, .9); c.fillRect(x, z - mh + (i + .8) * mh / 9, mw, mh / 9 * .2); } }
      else { const v = r() < .5, n = v ? 26 : 15; for (let i = 0; i < n; i++) { c.fillStyle = css(col[0] - .09, col[1], col[2] + 8, .55); v ? c.fillRect(x + i * mw / n, z - mh, mw / n * .4, mh) : c.fillRect(x, z - mh + i * mh / n, mw, mh / n * .42); } }
      const g = c.createLinearGradient(x, z - mh, x + mw * .6, z); g.addColorStop(0, 'rgba(255,255,230,.14)'); g.addColorStop(1, 'rgba(20,60,60,.13)'); c.fillStyle = g; c.fillRect(x, z - mh, mw, mh); c.restore();
      for (let i = 0; i < 26; i++) { const t = r() * (mw + mh), px = t < mw ? x + t : x + mw + .3, pz = t < mw ? z + .2 : z - (t - mw); c.fillStyle = css(.52, .1, 145, .8); c.beginPath(); c.arc(px, pz, .3 + r() * .5, 0, TAU); c.fill(); }
    }
    c.restore();
    const line = (f, z0, z1, w, st) => { c.beginPath(); for (let z = z0; z >= z1; z -= 1.5) z === z0 ? c.moveTo(f(z), z) : c.lineTo(f(z), z); c.lineWidth = w; c.strokeStyle = st; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
    line(river, -20, -190, 11, css(.7, .11, 135)); line(river, -20, -190, 8, css(.88, .07, 95)); line(river, -20, -190, 6.4, css(.72, .1, 222)); line(river, -20, -190, 3.4, css(.8, .08, 210, .6));
    const road = (f, a, b, w) => { line(f, a, b, w + .9, css(.7, .12, 128, .8)); line(f, a, b, w, css(.9, .045, 85)); }; road(path, 26, -84, 2.1);
    c.fillStyle = css(.89, .045, 82); c.beginPath(); c.ellipse(-15, -81, 15, 13, 0, 0, TAU); c.fill(); c.fillStyle = css(.93, .035, 85); c.beginPath(); c.ellipse(-15, -81, 6, 5.4, 0, 0, TAU); c.fill();
    for (const [ax, az, bx, bz] of [[-15, -81, 60, -96], [-15, -81, -80, -56], [-15, -81, 4, -146], [60, -96, 84, -118], [4, -146, -66, -142]]) { c.beginPath(); c.moveTo(ax, az); c.quadraticCurveTo((ax + bx) / 2 + (az - bz) * .14, (az + bz) / 2 + (bx - ax) * .1, bx, bz); c.lineWidth = 1.9; c.strokeStyle = css(.9, .045, 85); c.stroke(); }
    // 橋
    c.fillStyle = css(.62, .08, 50); for (const z of [-88, -122]) { c.save(); c.translate(river(z), z); c.rotate(.12); c.fillRect(-5, -1.4, 10, 2.8); c.fillStyle = css(.74, .08, 60); for (let i = 0; i < 9; i++) c.fillRect(-5 + i * 1.12, -1.2, .8, 2.4); c.restore(); }
    // 木と家の影（遠くの影はここで描いておく）
    for (const t of this.trees) if (Math.hypot(t.x, t.z) > 24) { const s = t.s * 1.5; c.fillStyle = 'rgba(24,62,70,.34)'; c.beginPath(); c.ellipse(t.x + s * .9, t.z - s * .55, s * 1.5, s * .95, -.5, 0, TAU); c.fill(); }
    for (const h of this.houses) { c.fillStyle = 'rgba(40,50,80,.32)'; c.beginPath(); c.ellipse(h.x + h.s * .7, h.z - h.s * .4, h.s * 1.3, h.s * .95, -.4, 0, TAU); c.fill(); }
    // 砂浜
    for (const [o, col] of [[13, css(.86, .07, 92, .5)], [10, css(.93, .05, 90)], [2, css(.87, .055, 85)]]) { c.beginPath(); c.moveTo(X0, Z0); for (let x = X0; x <= -X0; x += 3) c.lineTo(x, coast(x) + o); c.lineTo(-X0, Z0); c.fillStyle = col; c.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; this.map = t; return cv;
  }

  terrain() {
    const nx = 150, nz = 170, pos = [], nor = [], uv = [], idx = [], fx = i => { const t = i / nx * 2 - 1; return Math.sign(t) * (Math.abs(t) * 60 + Math.pow(Math.abs(t), 2.6) * 196); }, fz = j => { const t = j / nz; return 30 - t * 90 - Math.pow(t, 2.2) * 275; };
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = fx(i), z = fz(j), e = .5, h = height(x, z), n = new V3(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); pos.push(x, h, z); nor.push(n.x, n.y, n.z); uv.push((x - X0) / WX, (z - Z0) / WZ); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = air(new THREE.MeshStandardMaterial({ map: this.map, roughness: 1 }), this.shared, s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uTime; ${GLSL_NOISE}`).replace('#include <map_fragment>', `#include <map_fragment>
 { float n=vn3(vec3(vW.xz*1.3,1.))*.6+vn3(vec3(vW.xz*4.7,3.))*.4; diffuseColor.rgb*=.86+.28*n;
   vec2 q=vW.xz*.021-uTime*vec2(.012,.016); float cs=smoothstep(.5,.68,vn3(vec3(q,2.))*.65+vn3(vec3(q*2.3,5.))*.35); diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.74,.86),cs*smoothstep(10.,40.,length(vW.xz))); }`);
    });
    this.ground = new THREE.Mesh(g, m); this.ground.receiveShadow = true; this.ground.frustumCulled = false; this.g.add(this.ground);
    // 海
    const sm = new THREE.ShaderMaterial({ uniforms: this.shared, vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec3 vW; ${AIR_U} uniform vec3 uSea,uDeep,uSunCol,uMid,uHor; uniform float uTime; ${GLSL_NOISE}
void main(){ vec3 v=vW-cameraPosition; float D=length(v); v/=D; float l=clamp(40./D,.02,1.); vec2 p=vW.xz;
 vec2 g=vec2(0.); float a=1.; for(int i=0;i<3;i++){ float s=.22*pow(2.4,float(i)); vec3 q=vec3(p.x*s*.7+uTime*.12*float(i+1),p.y*s*1.6+uTime*.2,float(i)*5.+uTime*.16); float n=vn3(q); g+=a*vec2(vn3(q+vec3(.4,0.,0.))-n,vn3(q+vec3(0.,.4,0.))-n); a*=.6; }
 vec3 n=normalize(vec3(g.x*.7*l+g.x*.12,1.,g.y*.7*l+g.y*.16)); float f=pow(1.-max(dot(n,-v),0.),4.); vec3 r=reflect(v,n); vec3 sky=mix(uHor,uMid,clamp(r.y*3.,0.,1.));
 float dep=smoothstep(-150.,-420.,vW.z); vec3 c=mix(uSea,uDeep,dep*.75); c=mix(c,sky,clamp(f*.85,0.,.8));
 vec3 s=normalize(uSunDir); float sp=pow(max(dot(normalize(r*vec3(1.,.55,1.)),normalize(s*vec3(1.,.55,1.))),0.),220.); c+=uSunCol*sp*3.2; c+=uGlow*pow(max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(s.x,0.,s.z))),0.),60.)*.55;
 float sh=smoothstep(.62,.8,vn3(vec3(p*.35,uTime*.25))); float co=vW.z+176.-14.*sin(vW.x*.025)-8.*sin(vW.x*.061+1.)+26.*smoothstep(60.,150.,abs(vW.x)); float w=sin(co*.55+uTime*.8+vn3(vec3(p*.2,0.))*3.); c=mix(c,vec3(.95,.98,1.)*(uSunCol*.3+uHor*.55),smoothstep(.72,.98,w)*smoothstep(-16.,-2.,co)*.7*(.4+.6*sh));
 c=mix(c,uFog+uGlow*pow(max(dot(v,s),0.),7.)*.5,1.-exp(-D*uHaze*.8)); gl_FragColor=vec4(c,1.); }` });
    const sg = new THREE.PlaneGeometry(6000, 3000, 1, 1).rotateX(-PI / 2); this.sea = new THREE.Mesh(sg, sm); this.sea.position.set(0, SEA, -1645); this.sea.frustumCulled = false; this.g.add(this.sea);
  }

  // ---- 3. 木・家・風車 ----
  props() {
    const sh = this.shared, matT = softMat(sh, { sway: .011 }), mat = this.mat = softMat(sh), M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), up = new V3(0, 1, 0), r = rng(77);
    const wood = lch(.5, .06, 55), canopy = (seed, a, b, cell) => baked(`tree-${seed}-${cell}`, () => { const q = rng(seed), p = [C([0, 0, 0], [0, 1.1, 0], .17, .1, wood, 0, { k: .06 })]; for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, y = i < 6 ? 1.35 + q() * .3 : 2 + q() * .35, d = i < 6 ? .55 : .24; p.push(E([Math.cos(t) * d, y, Math.sin(t) * d], [.52 + q() * .14, .46 + q() * .12, .52 + q() * .14], i % 3 ? a : b, 0, { k: .12, kc: .3 })); } return toGeo(new Parts().addSkin(skin(p, [{ col: b, f: (x, y, z, n) => y > 1 ? sat(n[1]) * .75 : 0 }], cell))); });
    const near = t => Math.hypot(t.x, t.z) < 46, geos = [.115, .24].flatMap(c => [canopy(3, lch(.63, .135, 138), lch(.78, .15, 122), c), canopy(9, lch(.8, .1, 355), lch(.92, .055, 350), c), canopy(15, lch(.55, .11, 146), lch(.68, .135, 134), c)]); // 遠くの木は粗い形で、影は地面の絵にまかせる
    this.treeMesh = geos.map((g, q) => { const k = q % 3, L = this.trees.filter(t => t.k === k && near(t) === q < 3), m = new THREE.InstancedMesh(g, matT, L.length); L.forEach((t, i) => { m.setMatrixAt(i, M.compose(new V3(t.x, t.y, t.z), Qt.setFromAxisAngle(up, r() * TAU), new V3(t.s, t.s * (.9 + r() * .3), t.s))); const v = .88 + r() * .24; m.setColorAt(i, new THREE.Color(v, v, v)); }); m.castShadow = q < 3; m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); return m; });
    // 家：4色の屋根
    const wall = lch(.95, .025, 85), roofs = [lch(.62, .17, 32), lch(.7, .15, 55), lch(.6, .1, 245), lch(.66, .13, 155)];
    roofs.forEach((rc, k) => {
      const g = baked('house-' + k, () => { const p = [Q([0, .42, 0], [.52, .44, .66], .06, wall, 0), Q([0, .84, 0], [.36, .36, .64], .05, wall, 0, { rot: [0, 0, PI / 4] })]; for (const s of [1, -1]) p.push(Q([s * .33, 1.03, 0], [.5, .07, .8], .05, rc, 0, { rot: [0, 0, -s * .8], k: .01, kc: .005 })); p.push(Q([.26, 1.3, -.25], [.09, .24, .09], .02, lch(.7, .08, 40), 0, { k: .01 }));
      const P = new Parts().addSkin(skin(p, [], .085)), win = lch(.45, .07, 240), fr = lch(.99, .01, 90); for (const s of [1, -1]) { box(P, [0, .92, s * .675], [.11, .11, .02], win, { gloss: .7 }); box(P, [s * .535, .46, .25], [.02, .13, .11], win, { gloss: .7 }); box(P, [s * .535, .46, -.25], [.02, .13, .11], win, { gloss: .7 }); } box(P, [0, .28, .675], [.13, .24, .025], lch(.55, .1, 45)); box(P, [-.3, .46, .675], [.09, .11, .02], win, { gloss: .7 }); box(P, [.3, .46, .675], [.09, .11, .02], win, { gloss: .7 }); void fr;
      return toGeo(P); });
      const L = this.houses.filter(h => h.k === k), m = new THREE.InstancedMesh(g, mat, L.length); L.forEach((h, i) => m.setMatrixAt(i, M.compose(new V3(h.x, h.y - .1, h.z), Qt.setFromAxisAngle(up, h.a), new V3(h.s, h.s, h.s)))); m.receiveShadow = true; m.frustumCulled = false; this.g.add(m);
    });
    // 風車
    const tower = parts(P => {
      const w = lch(.96, .02, 85), red = lch(.6, .17, 30); lathe(P, [[1.5, -1, w], [1.42, 0, w], [1.2, 2.4, w], [.95, 5.6, w], [.95, 5.62, lch(.75, .06, 60)], [1.12, 5.62, lch(.75, .06, 60)], [1.12, 5.78, lch(.75, .06, 60)], [.98, 5.8, red], [.94, 6.2, red], [.72, 6.75, red], [.38, 7.1, red], [.02, 7.2, red]], w, { seg: 28 });
      for (const y of [1.6, 3.6]) box(P, [0, y, 1.32 - y * .08], [.2, .28, .06], lch(.45, .07, 240), { gloss: .7 }); box(P, [0, .45, 1.44], [.36, .62, .08], lch(.55, .12, 45)); P.tube([[0, 6.2, .4], [0, 6.2, 1.5]], .13, lch(.5, .06, 50), 0);
    }), blade = parts(P => {
      const wd = lch(.55, .07, 50), cl = [lch(.97, .02, 90), lch(.72, .17, 30), lch(.97, .02, 90), lch(.72, .17, 30)]; P.ball([0, 0, .1], [.24, .24, .16], lch(.7, .15, 60), 0);
      for (let i = 0; i < 4; i++) { const a = i * PI / 2, R = (x, y, z) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; box(P, R(0, 1.9, 0), [.06, 1.9, .05], wd, { rot: a }); box(P, R(.42, 2.2, .02), [.34, 1.45, .012], cl[i], { rot: a }); for (let j = 0; j < 6; j++) box(P, R(.42, .85 + j * .54, .045), [.37, .025, .015], wd, { rot: a }); box(P, R(.79, 2.2, .04), [.025, 1.46, .02], wd, { rot: a }); }
    });
    const tg = toGeo(tower), bg = toGeo(blade), tm = new THREE.InstancedMesh(tg, mat, this.mills.length); tm.castShadow = tm.receiveShadow = true; tm.frustumCulled = false; this.blades = new THREE.InstancedMesh(bg, mat, this.mills.length); this.blades.castShadow = true; this.blades.frustumCulled = false;
    this.millM = this.mills.map(([x, z, s], i) => { const a = (r() - .5) * .5 - x * .004, y = height(x, z) - .1; tm.setMatrixAt(i, M.compose(new V3(x, y, z), Qt.setFromAxisAngle(up, a), new V3(s, s, s))); return { x, y, z, s, a, sp: 1, base: M.clone(), ph: r() * 6 }; }); this.g.add(tm, this.blades);
    // 島・灯台・舟
    const isl = new Parts(), q = rng(4); for (const [x, z, w, h] of [[-190, -430, 74, 26], [-120, -470, 40, 15], [170, -520, 96, 36], [250, -480, 60, 20], [70, -700, 60, 15], [-330, -620, 120, 44], [400, -700, 150, 52]]) for (let i = 0; i < 5; i++) isl.ball([x + (q() - .5) * w * .9, SEA - 2, z + (q() - .5) * 20], [w * (.28 + q() * .2), h * (.55 + q() * .5), 20 + q() * 12], lch(.62 + q() * .06, .1, 140), 0, { n: [0, 0, 1], seg: 20 });
    lathe(isl, [[3.4, 0], [2.4, 16], [3.2, 16.1], [3.2, 17], [1.8, 17.1], [1.8, 20], [2.4, 20.1], [.1, 23]], 0, { c: [-104, 1, -452], seg: 16, tint: (t, u, p) => p[1] > 19.9 || Math.floor(p[1] / 5.4) % 2 ? lch(.62, .18, 28) : lch(.97, .01, 90) }); this.g.add(new THREE.Mesh(toGeo(isl), mat));
    const boat = parts(P => { P.ball([0, 0, 0], [1.9, .62, .75], lch(.62, .15, 35), 0, { seg: 16 }); box(P, [0, .32, 0], [1.6, .06, .55], lch(.85, .07, 75)); P.tube([[0, .3, 0], [0, 4.4, 0]], .06, lch(.6, .06, 60), 0); for (const s of [1, -1]) { const o = P.pos.length / 3; for (const [x, y] of [[s * .12, .9], [s * (s > 0 ? 1.9 : 1.4), .95], [s * .1, 4.2]]) { P.pos.push(x, y, s * .05); P.nor.push(0, .1, .995); P.vert(lch(.98, .015, 85), 0, 0, 0); } P.idx.push(o, s > 0 ? o + 1 : o + 2, s > 0 ? o + 2 : o + 1, o, s > 0 ? o + 2 : o + 1, s > 0 ? o + 1 : o + 2); } });
    this.boatL = Array.from({ length: 9 }, (_, i) => ({ x: -110 + i * 29 + q() * 14, z: -214 - q() * 90 - (i % 3) * 26, s: 1.9 + q() * .8, v: (q() < .5 ? -1 : 1) * (.7 + q() * .6), ph: q() * 6 })); this.boats = new THREE.InstancedMesh(toGeo(boat), mat, 9); this.boats.frustumCulled = false; this.g.add(this.boats);
  }

  // ---- 4. 丘の上の草と花 ----
  meadow() {
    const r = rng(8), N = 21000, g = new THREE.InstancedBufferGeometry(), pos = [], idx = [], S = 3; for (let j = 0; j <= S; j++) for (const s of j === S ? [0] : [-1, 1]) pos.push(s * (1 - j / S * .75), j / S, 0); idx.push(0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const a = new Float32Array(N * 4), b = new Float32Array(N * 3); let n = 0;
    while (n < N) { const z = 19.2 - Math.pow(r(), 1.25) * 34, w = 7 + (19 - z) * .52, x = (r() - .5) * 2 * w; if (Math.abs(x - path(z)) < 1.0 + r() * .5 && z < 30) { if (r() > .06) continue; } if (noise3(x * .35, 2, z * .35) < -.35 && r() < .5) continue; a.set([x, height(x, z) - .02, z, r() * TAU], n * 4); b.set([.24 + r() * .3 + .14 * noise3(x * .5, 7, z * .5), r(), noise3(x * .22, 4, z * .22) * .5 + .5], n * 3); n++; }
    g.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aV', new THREE.InstancedBufferAttribute(b, 3)); g.instanceCount = N;
    const m = air(new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), this.shared, s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aI; attribute vec3 aV; varying vec3 vG; uniform float uTime,uWind; ${GLSL_NOISE}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,.12);')
        .replace('#include <begin_vertex>', `float t=position.y; vec2 q=aI.xz*.16-uTime*vec2(.55,.75)*(.7+uWind); float gu=vn3(vec3(q,1.)); float be=(.16+uWind*(.28+gu*1.25))*t*t; float c=cos(aI.w),sn=sin(aI.w); vec3 transformed=vec3(position.x*c,0.,position.x*sn)*(.026+.018*aV.y); transformed.y=t*aV.x*(1.-be*.38); transformed.xz+=(vec2(.6,.8)*be+vec2(c,sn)*.14*t)*aV.x*1.5; transformed.x+=sin(uTime*6.+aI.x*5.)*.012*t*t; transformed+=aI.xyz;
 vG=vec3(t,aV.y,aV.z+gu*.55*t);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <color_fragment>', `vec3 lo=vec3(${lch(.6, .13, 137).map(v => v.toFixed(3))}),hi=vec3(${lch(.86, .16, 118).map(v => v.toFixed(3))}),wa=vec3(${lch(.9, .12, 104).map(v => v.toFixed(3))}); diffuseColor.rgb=mix(lo,mix(hi,wa,clamp(vG.z-.45,0.,1.)*.7),clamp(vG.x*1.05,0.,1.))*(.86+.26*vG.y);`)
        .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vG.x*max(dot(normalize(vViewPosition),-normalize((viewMatrix*vec4(uSunDir,0.)).xyz)),0.)*.3;\n#include <opaque_fragment>');
    });
    this.grass = new THREE.Mesh(g, m); this.grass.frustumCulled = false; this.grass.receiveShadow = true; this.g.add(this.grass);
    // 花：チューリップ・白い花・たんぽぽ
    const stem = lch(.62, .13, 138), petal = (P, a, r0, r1, w, y0, y1, up) => { const o = P.pos.length / 3, c = Math.cos(a), s = Math.sin(a), n = new V3(c * (1 - up), up + .1, s * (1 - up)).normalize(); for (const [r, h, k] of [[r0, y0, 0], [(r0 + r1) / 2, (y0 + y1) / 2, -w], [r1, y1, 0], [(r0 + r1) / 2, (y0 + y1) / 2, w]]) { P.pos.push(c * r - s * k, h, s * r + c * k); P.nor.push(n.x, n.y, n.z); P.vert([1, 1, 1], 0, 0, 0); } P.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }, stalk = (P, h, w) => { for (const q of [0, PI / 2]) { const o = P.pos.length / 3, c = Math.cos(q) * w, s = Math.sin(q) * w; for (const [k, y] of [[-1, 0], [1, 0], [1, h], [-1, h]]) { P.pos.push(c * k, y, s * k); P.nor.push(0, .9, .4); P.vert(stem, 0, 0, 0); } P.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); } }, fl = [parts(P => { stalk(P, .4, .014); const o = P.col.length; for (const a of [.3, 2.6]) petal(P, a, .01, .13, .035, .02, .3, .5); for (let i = o; i < P.col.length; i++) P.col[i] = stem[i % 3]; lathe(P, [[.005, .37], [.07, .4], [.092, .46], [.082, .53]], [1, 1, 1], { seg: 9 }); for (let i = 0; i < 6; i++) petal(P, i / 6 * TAU, .078, .062, .046, .5, .6, .1); }),
      parts(P => { stalk(P, .24, .009); for (let i = 0; i < 8; i++) petal(P, i / 8 * TAU, .02, .12, .032, .245, .27, 1); lathe(P, [[.038, .25], [.03, .275], [.002, .285]], lch(.86, .17, 88), { seg: 8 }); })];
    const cols = [[lch(.64, .21, 25), lch(.84, .12, 355), lch(.9, .16, 95), lch(.97, .02, 90), lch(.7, .17, 330)], [lch(.98, .01, 95), lch(.86, .09, 320), lch(.9, .15, 95), lch(.82, .09, 250)]], M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), mat = softMat(this.shared, { sway: .55, side: THREE.DoubleSide });
    fl.forEach((P, k) => { const n = k ? 420 : 150, m = new THREE.InstancedMesh(toGeo(P), mat, n), cl = Array.from({ length: k ? 26 : 11 }, () => [(r() - .5) * 26, 14 - r() * 23]); let i = 0; while (i < n) { const c = cl[r() * cl.length | 0], x = c[0] + (r() + r() - 1) * 2.6, z = c[1] + (r() + r() - 1) * 2.2; if (Math.abs(x - path(z)) < 1.5 || Math.hypot(x, z) < 2) continue; const s = (k ? 1.15 : 1.25) * (.8 + r() * .5); m.setMatrixAt(i, M.compose(new V3(x, height(x, z) - .03, z), Qt.setFromAxisAngle(new V3(0, 1, 0), r() * TAU), new V3(s, s, s))); m.setColorAt(i, new THREE.Color(...cols[k][cl.indexOf(c) % cols[k].length])); i++; } m.castShadow = k === 0; m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); (this.flowers ||= []).push(m); });
  }

  // ---- 5. 鳥がとまる大きな桜・柵・かざぐるま・こいのぼり ----
  hilltop() {
    const r = rng(31), sh = this.shared, wood = lch(.55, .06, 50), pale = lch(.9, .035, 80), tx = -7.4, tz = -4.6, ty = height(tx, tz) - .15; this.perches = [];
    const blobs = [[0, 4.5, 0, 1.55], [-1.7, 3.9, .3, 1.15], [1.75, 3.95, .2, 1.2], [-.8, 5.5, -.2, 1.15], [.95, 5.45, .1, 1.1], [.2, 3.7, 1.0, 1.05], [0, 3.8, -1.1, 1.1], [-2.5, 3.3, .1, .75], [2.6, 3.4, 0, .75]], p1 = lch(.79, .105, 356), p2 = lch(.93, .05, 350);
    const sg = baked('sakura', () => { const P = new Parts().addSkin(skin([C([0, 0, 0], [.1, 2.2, 0], .42, .3, wood, 0, { k: .2 }), C([.1, 2, 0], [-1.5, 3.7, .2], .2, .12, wood, 0, { k: .1 }), C([.1, 2, 0], [1.6, 3.8, .1], .2, .12, wood, 0, { k: .1 }), C([0, .1, 0], [-.6, -.1, .3], .22, .08, wood, 0, { k: .2 }), C([0, .1, 0], [.6, -.1, .35], .22, .08, wood, 0, { k: .2 }), ...blobs.map(b => E([b[0], b[1], b[2]], [b[3], b[3] * .82, b[3]], p1, 0, { k: .3, kc: .1 }))], [{ col: p2, f: (x, y, z, n) => y > 2.8 ? sat(n[1] * .9 + .1) : 0 }], .2));
    // 花びらのふさ
    for (let i = 0; i < 3800; i++) { const b = blobs[r() * blobs.length | 0], u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u), n = [Math.cos(a) * s, u, Math.sin(a) * s], q = [b[0] + n[0] * b[3] * 1.02, b[1] + n[1] * b[3] * .84, b[2] + n[2] * b[3] * 1.02]; if (blobs.some(o => o !== b && Math.hypot(q[0] - o[0], (q[1] - o[1]) / .82, q[2] - o[2]) < o[3] * .96)) continue; const w = .12 + r() * .15, k = sat(.4 + n[1] * .5 + (r() - .5) * .8); tuft(P, q, n, w, p1.map((v, j) => mix(v * .92, p2[j], k)), r); }
    return toGeo(P); });
    const tree = new THREE.Mesh(sg, softMat(sh, { side: THREE.DoubleSide })); tree.position.set(tx, ty, tz); tree.castShadow = tree.receiveShadow = true; this.g.add(tree); this.sakura = tree; this.sakuraTop = new V3(tx, ty + 4.4, tz);
    for (const [bx, by, bz, br] of blobs) for (const a of [0, -1, 1, -.5, .5]) { if (this.perches.length > 17) break; const q = [bx + Math.sin(a) * br * .75, by + Math.cos(a) * br * .8, bz + br * .35]; if (blobs.some(o => Math.hypot(q[0] - o[0], (q[1] - o[1]) / .82, q[2] - o[2]) < o[3] * .92)) continue; if (this.perches.every(o => Math.hypot(o.x - tx - q[0], o.y - ty - q[1]) > .72)) this.perches.push(new V3(tx + q[0], ty + q[1] + .02, tz + q[2])); }
    // 柵
    const F = new Parts(), post = []; for (let i = 0; i <= 9; i++) { const x = -4.6 + i * 1.28, z = -3.6 - .035 * (x - 1) * (x - 1) * .6; post.push([x, height(x, z), z]); }
    post.forEach(([x, y, z], i) => { box(F, [x, y + .5, z], [.085, .62, .085], pale, { yaw: r() * .3, rot: (r() - .5) * .06 }); F.ball([x, y + 1.13, z], [.1, .06, .1], pale, 0, { seg: 8 }); if (i) { const q = post[i - 1]; for (const h of [.45, .9]) F.tube([[q[0], q[1] + h, q[2]], [x, y + h, z]], .05, pale, 0, { seg: 7 }); } }); for (let i = 0; i < 9; i++) { const a = post[i], b = post[i + 1]; this.perches.push(new V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .95, (a[2] + b[2]) / 2)); }
    this.posts = post; const fm = new THREE.Mesh(toGeo(F), this.mat); fm.castShadow = fm.receiveShadow = true; this.g.add(fm);
    // かざぐるま
    const pw = parts(P => { const c = [lch(.68, .18, 25), lch(.86, .16, 92), lch(.7, .13, 235), lch(.75, .15, 145), lch(.78, .13, 350), lch(.75, .16, 55), lch(.66, .15, 300), lch(.82, .1, 195)]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, o = P.pos.length / 3, L = [[0, 0, .02], [.13, .02, .1], [.42, .02, .05], [.38, .22, -.02], [.17, .15, .0]]; for (const [x, y, z] of L) { P.pos.push(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z); const n = new V3(-.3 * Math.sin(a), .3 * Math.cos(a), 1).normalize(); P.nor.push(n.x, n.y, n.z); P.vert(c[i], 0, .3, 0); } P.idx.push(o, o + 1, o + 4, o + 1, o + 2, o + 3, o + 1, o + 3, o + 4); } P.ball([0, 0, .06], [.06, .06, .04], [1, 1, .95], 0, { gloss: .8, seg: 10 }); });
    this.pin = [[-3.0, 1.6, 1.0], [3.4, .6, 1.15], [5.2, 1.9, .9], [-5.2, .5, .95], [7.2, -.2, 1.1], [2.5, -3.9, .9]].map(([x, z, s], i) => ({ x, z, s, y: height(x, z), h: 1.15 * s + (i === 5 ? .4 : 0), sp: 3 + i * .3, a: i })); const sticks = new Parts(); for (const p of this.pin) sticks.tube([[p.x, p.y - .1, p.z], [p.x, p.y + p.h, p.z]], .032, pale, 0, { seg: 7 }); const sm = new THREE.Mesh(toGeo(sticks), this.mat); sm.castShadow = true; this.g.add(sm);
    this.pinM = new THREE.InstancedMesh(toGeo(pw), softMat(sh, { side: THREE.DoubleSide }), this.pin.length); this.pinM.castShadow = true; this.pinM.frustumCulled = false; this.g.add(this.pinM);
    // こいのぼり
    const kx = 9.6, kz = -6.2, ky = height(kx, kz), pole = parts(P => { P.tube([[kx, ky - .2, kz], [kx, ky + 8.6, kz]], .07, pale, 0, { seg: 8 }); P.ball([kx, ky + 8.75, kz], [.18, .18, .18], lch(.84, .15, 88), 0, { gloss: .9 }); }), pm = new THREE.Mesh(toGeo(pole), this.mat); pm.castShadow = true; this.g.add(pm); this.pole = new V3(kx, ky, kz); this.perches.push(new V3(kx, ky + 8.9, kz));
    const koi = parts(P => [[lch(.38, .05, 265), lch(.72, .05, 250), 1.25, 7.9], [lch(.62, .2, 25), lch(.86, .1, 40), 1.02, 6.7], [lch(.62, .14, 245), lch(.85, .07, 220), .84, 5.7]].forEach(([c, c2, s, y]) => { const n = 26, seg = 14, o = P.pos.length / 3, w = lch(.98, .01, 90); for (let j = 0; j <= n; j++) for (let i = 0; i <= seg; i++) { const t = j / n, a = i / seg * TAU, R = s * (t < .82 ? .36 * (1 - t * .42) : .36 * (1 - .82 * .42) * (1 + (t - .82) * 1.2)), fl = t > .72 ? Math.max(.06, 1 - (t - .72) * 4.6) : 1, x = Math.cos(a) * R * fl, yy = Math.sin(a) * R * (t > .82 ? 1 + (t - .82) * 4 : 1); P.pos.push(x, y + yy, t * 3.1 * s); P.nor.push(Math.cos(a), Math.sin(a), .1); const sc = Math.sin(t * 60) * Math.cos(a * 7 + Math.floor(t * 19) * PI) > .1, ey = Math.hypot((t - .1) * 3.1, (Math.sin(a) - .25) * .36), k = ey < .09 ? lch(.2, .02, 0) : ey < .17 ? w : t < .045 || (t > .2 && t < .235) ? w : Math.sin(a) < -.6 && t < .8 ? w : t > .22 && t < .8 && sc ? c2 : c; P.vert(k, 0, t * 3.1 * s, 0); } for (let j = 0; j < n; j++) for (let i = 0; i < seg; i++) { const a = o + j * (seg + 1) + i, b = a + seg + 1; P.idx.push(a, a + 1, b, b, a + 1, b + 1); } }));
    const km = air(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), sh, s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aMat; uniform float uTime,uWind;').replace('#include <begin_vertex>', `#include <begin_vertex>\n float t=aMat.x; float w=uTime*(4.+uWind*2.5)-t*2.1+position.y; float dr=mix(1.,.12,clamp(uWind*1.35,0.,1.)); transformed.y+=sin(w)*.13*t-dr*t*t*.24; transformed.x+=cos(w*.8)*.14*t+t*.62;`); }); this.koi = new THREE.Mesh(toGeo(koi), km); this.koi.position.set(kx + .08, ky, kz + .1); this.koi.castShadow = true; this.koi.frustumCulled = false; this.g.add(this.koi);
  }

  // ---- 動き ----
  gust(i) { this.pin[i].sp += 16; }
  update(dt, camY, wind) {
    this.t = (this.t || 0) + dt; const M = new THREE.Matrix4(), N = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new V3(0, 0, 1), up = new V3(0, 1, 0); this.g.visible = camY < 66; if (!this.g.visible) return;
    const near = camY < 34; this.grass.visible = near; this.flowers.forEach(f => { f.visible = near; });
    if (camY < 45) { this.pin.forEach((p, i) => { p.sp += (3 + wind * 9 - p.sp) * (1 - Math.exp(-dt * .8)); p.a += p.sp * dt; this.pinM.setMatrixAt(i, M.compose(new V3(p.x, p.y + p.h, p.z + .05), new THREE.Quaternion().setFromAxisAngle(up, .25).multiply(q.setFromAxisAngle(z, -p.a)), new V3(p.s, p.s, p.s))); }); this.pinM.instanceMatrix.needsUpdate = true; }
    this.millM.forEach((m, i) => { m.sp += (.5 + wind * 1.1 - m.sp) * (1 - Math.exp(-dt * .6)); m.ph += m.sp * dt; this.blades.setMatrixAt(i, M.copy(m.base).multiply(N.compose(new V3(0, 6.2, 1.5), q.setFromAxisAngle(z, -m.ph), new V3(1, 1, 1)))); }); this.blades.instanceMatrix.needsUpdate = true;
    this.boatL.forEach((b, i) => { b.x += b.v * dt; if (Math.abs(b.x) > 190) b.v *= -1; this.boats.setMatrixAt(i, M.compose(new V3(b.x, SEA + .35 + Math.sin(this.t * 1.1 + b.ph) * .16, b.z), q.setFromAxisAngle(z, Math.sin(this.t * .9 + b.ph) * .07), new V3(b.s * Math.sign(b.v), b.s, b.s))); }); this.boats.instanceMatrix.needsUpdate = true;
  }
}
export { SEA, merge };
