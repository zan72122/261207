// 舞台：砂浜・岩・瓶・生き物・小物。A=不透明、B=水やガラス
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { creature, geom } from './models.js';
import { U, toyMat, makeSea, makePool, makeFall, makeDrops, makeSky, makeEnv, floatTex, setMood, SKY } from './gfx.js';
import { Shallow, Ripples, Pool, Drops, NX, NZ, DX, X0, Z0, beach } from './sim.js';
import { rnd, clamp, ss, lerp } from './util.js';
const V3 = THREE.Vector3;
export const SX = 256, SZ = 120, SX0 = -9, SZ0 = -2, SDX = 18 / 256, SDZ = 8.4 / 120;      // 砂の状態（ぬれ・みぞ・波打ち跡）

export class World {
  constructor(pipe) {
    this.pipe = pipe; const A = this.A = new THREE.Scene(), B = this.B = new THREE.Scene();
    // 岩の高さを格子に写す（水のぶつかりと、生き物の足場に使う）
    const rg = geom('rocks'), rp = rg.attributes.position; this.rn = 70; this.rh = new Float32Array(70 * 46).fill(-9); { const ix = rg.index.array, put = (x, y, z) => { const a = Math.floor(x / .15), b = Math.floor((z + 4) / .15); if (a >= 0 && a < 70 && b >= 0 && b < 46 && y > this.rh[b * 70 + a]) this.rh[b * 70 + a] = y; }; const q = i => [rp.getX(i), rp.getY(i), rp.getZ(i)];
      for (let t = 0; t < ix.length; t += 3) { const A3 = q(ix[t]), B3 = q(ix[t + 1]), C3 = q(ix[t + 2]), n = Math.min(12, Math.ceil(Math.max(Math.hypot(B3[0] - A3[0], B3[2] - A3[2]), Math.hypot(C3[0] - A3[0], C3[2] - A3[2]), Math.hypot(C3[0] - B3[0], C3[2] - B3[2])) / .07)); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; put(A3[0] * w + B3[0] * u + C3[0] * v, A3[1] * w + B3[1] * u + C3[1] * v, A3[2] * w + B3[2] * u + C3[2] * v); } } }
    this.rockTop = (x, z) => { const a = Math.floor(x / .15), b = Math.floor((z + 4) / .15); return a < 0 || a >= 70 || b < 0 || b >= 46 ? -9 : this.rh[b * 70 + a]; };
    this.sea = new Shallow(this.rockTop); this.rip = new Ripples(200, 190, -10, -14, .1); this.drops = new Drops(1100);
    this.pools = [new Pool(6.35, 2.02, -1.05, 1.02, .78, 1, [5.62, -.72], 1), new Pool(4.55, 1.15, -.10, .92, .72, 1, [3.86, -.55], 2), new Pool(2.95, .50, -1.25, .86, .68, 1, [2.25, -1.72], -1)]; this.pools[1].V = .34; this.pools[2].V = .40;
    this.falls = []; const fa = [[[5.52, 1.98, -.70], [4.98, 1.10, -.36]], [[3.78, 1.12, -.62], [3.30, .46, -.98]], [[2.20, .46, -1.76], [1.72, -.05, -2.16]]];
    // GPU へ渡すテクスチャ
    this.tA = floatTex(this.sea.texA, NX, NZ); this.tB = floatTex(this.sea.texB, NX, NZ); U.uA.value = this.tA; U.uB.value = this.tB;
    this.ripArr = new Float32Array(200 * 190); this.tR = new THREE.DataTexture(this.ripArr, 200, 190, THREE.RedFormat, THREE.FloatType); this.tR.internalFormat = 'R16F'; this.tR.minFilter = this.tR.magFilter = THREE.LinearFilter; this.tR.needsUpdate = true; U.uRip.value = this.tR;
    this.shore = new Uint8Array(SX * SZ * 4); this.wet = new Float32Array(SX * SZ); this.carve = new Float32Array(SX * SZ); this.mark = new Float32Array(SX * SZ); this.tS = new THREE.DataTexture(this.shore, SX, SZ); this.tS.minFilter = this.tS.magFilter = THREE.LinearFilter; this.tS.needsUpdate = true; U.uShore.value = this.tS; this.shoreRow = 0;
    // 光
    this.light = new THREE.DirectionalLight('#fff', 1); this.light.castShadow = true; const sc = this.light.shadow; sc.mapSize.set(2048, 2048); sc.bias = -.0006; sc.normalBias = .035; sc.radius = 3; A.add(this.light, this.light.target); this.hemi = new THREE.HemisphereLight('#fff', '#fff', 1); A.add(this.hemi);
    this.envs = [0, 1, 2].map(i => { setMood(i, {}); return makeEnv(pipe.r); });
    this.mat = toyMat({ rough: .42, rim: .26 }); this.matRock = toyMat({ rough: .86, wet: .42, rim: .10, rock: true }); this.matWood = toyMat({ rough: .8, wet: .35, rim: .12 }); this.matSoft = toyMat({ rough: .7, rim: .2 }); this.matWhale = toyMat({ rough: .42, rim: .26, whale: true }); this.matCloud = toyMat({ rough: 1, rim: .30, env: .3 });
    A.add(makeSky()); this.buildBeach(); this.buildFar();
    this.rocks = new THREE.Mesh(rg, this.matRock); this.rocks.castShadow = this.rocks.receiveShadow = true; A.add(this.rocks);
    this.seaMesh = makeSea(); B.add(this.seaMesh);
    this.poolTex = this.pools.map(p => { const a = new Float32Array(1600), t = new THREE.DataTexture(a, 40, 40, THREE.RedFormat, THREE.FloatType); t.internalFormat = 'R16F'; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
    this.poolMesh = this.pools.map((p, i) => { const m = makePool(p, this.poolTex[i]); B.add(m); return m; }); this.falls = fa.map(([a, b], i) => { const m = makeFall(a, b, i ? .26 : .30); m.userData.a = a; m.userData.b = b; B.add(m); return m; });
    this.dropMesh = makeDrops(this.drops); B.add(this.dropMesh);
    this.buildBottle(); this.buildProps();
  }
  mood(f) { this.moodF = f; const o = {}; setMood(f, o); this.exp = o.exp; const s = U.uSunDir.value, c = U.uSunCol.value, k = Math.max(c.r, c.g, c.b); this.light.color.copy(c).multiplyScalar(1 / k); this.light.intensity = k * 1.12; this.sunD = s; this.hemi.color.copy(U.uSkyMid.value); this.hemi.groundColor.setRGB(.62, .47, .36); this.hemi.intensity = U.uAmb.value * .95; this.envF = f; this.A.environmentIntensity = .46; }
  /** 環境光は2枚を混ぜて、時刻と一緒になめらかに変える */
  syncEnv() { const f = Math.round((((this.envF || 0) % 3) + 3) % 3 * 24) / 24; if (f === this.envQ) return; this.envQ = f; const P = this.pipe, e = this.envs, i = Math.floor(f) % 3; if (!this.envT) { const s = e[0].image; this.envT = new THREE.WebGLRenderTarget(s.width, s.height, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false }); this.envT.texture.mapping = THREE.CubeUVReflectionMapping; this.A.environment = this.envT.texture; } const u = P.mMix.uniforms; u.a.value = e[i]; u.b.value = e[(i + 1) % 3]; u.k.value = f - Math.floor(f); P.pass(P.mMix, this.envT); }
  aim(x, z, r = 9) { const s = this.light.shadow.camera; if (s.right !== r) { s.left = -r; s.right = r; s.top = r; s.bottom = -r; s.near = 1; s.far = 60; s.updateProjectionMatrix(); } this.light.target.position.set(x, 0, z); this.light.position.set(x, 0, z).addScaledVector(this.sunD, 28); }
  ground(x, z) { return Math.max(beach(x, z), this.rockTop(x, z)); }

  buildBeach() {
    const xs = [], zs = []; for (let x = -11; x <= 11.01; x += .22) xs.push(x); for (let x = 11, d = .3; x < 60;) { x += d; d *= 1.25; xs.push(x); xs.unshift(-x); } for (let z = -26; z < -3; z += .8) zs.push(z); for (let z = -3; z < 7; z += .2) zs.push(z); for (let z = 7; z < 16; z += .6) zs.push(z);
    const P = [], I = [], n = xs.length; zs.forEach((z, j) => xs.forEach((x, i) => { P.push(x, beach(x, z), z); if (j < zs.length - 1 && i < n - 1) { const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } }));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); this.sandMat = toyMat({ sand: true }); const m = new THREE.Mesh(g, this.sandMat); m.receiveShadow = true; m.frustumCulled = false; this.A.add(m);
    // 瓶が埋まっている砂の山（砂と同じ世界座標の模様なので継ぎ目が出ない）
    const mg = new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), mp = mg.attributes.position; for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), z = mp.getZ(i), r = Math.hypot(x, z); mp.setXYZ(i, x, Math.cos(Math.min(1, r) * Math.PI) * .5 + .5 + (r < .98 ? .05 * Math.sin(x * 7 + z * 4) : 0), z); } mg.computeVertexNormals(); this.mound = new THREE.Mesh(mg, this.sandMat); this.mound.receiveShadow = this.mound.castShadow = true; this.A.add(this.mound);
  }
  buildFar() {
    const A = this.A, isle = (x, z, s, ry, light) => { const g = new THREE.Group(); const m = new THREE.Mesh(geom('isle'), this.matSoft); g.add(m); if (light) { const L = new THREE.Group(), std = (c, r = .6) => new THREE.MeshStandardMaterial({ color: c, roughness: r }); const pts = [[.30, .9], [.285, 1.25], [.265, 1.6], [.245, 1.95], [.225, 2.3], [.212, 2.55]]; for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(pts[i + 1][0], pts[i][0], pts[i + 1][1] - pts[i][1], 28), std(i % 2 ? '#d9584b' : '#fbf1e2')); c.position.y = (pts[i][1] + pts[i + 1][1]) / 2; L.add(c); } const bal = new THREE.Mesh(new THREE.CylinderGeometry(.31, .29, .07, 28), std('#6b4a4a')); bal.position.y = 2.58; const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.145, .145, .30, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.5, .75) })); lamp.position.y = 2.76; const roof = new THREE.Mesh(new THREE.ConeGeometry(.26, .30, 28), std('#d9584b')); roof.position.y = 3.05; L.add(bal, lamp, roof); L.position.set(.95, .08, -.1); g.add(L); } g.position.set(x, .3, z); g.scale.setScalar(s); g.rotation.y = ry; A.add(g); return g; };
    this.isle = isle(-19, -66, 4.4, .25, true); isle(34, -92, 5.5, 2.6, false); isle(12, -130, 5, 1.2, false);
    this.clouds = [['cloud1', -46, 24, -150, 11], ['cloud2', 14, 29, -160, 11], ['cloud1', 62, 20, -170, 13], ['cloud2', -92, 17, -165, 13], ['cloud2', -14, 12, -190, 9]].map(([n, x, y, z, s]) => { const m = new THREE.Mesh(geom(n), this.matCloud); m.position.set(x, y, z); m.scale.setScalar(s); A.add(m); return m; });
  }
  buildBottle() {
    const pts = [[0, -.52], [.13, -.52], [.175, -.49], [.185, -.44], [.185, .12], [.172, .20], [.12, .29], [.078, .35], [.070, .46], [.070, .50], [.092, .505], [.095, .55], [.078, .56]].map(p => new THREE.Vector2(...p));
    const curve = new THREE.SplineCurve(pts), prof = []; pts.forEach(p => prof.push(p)); const g = new THREE.LatheGeometry(prof, 40); g.computeVertexNormals();
    const u = this.glassU = { ...U, uTint: { value: new THREE.Color('#8fe0d0') }, uWl: { value: -9 }, uK: { value: 1 } };
    const mk = side => new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, side, vertexShader: 'varying vec3 vW,vN; varying float vD; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; vD=gl_Position.w; }',
      fragmentShader: `varying vec3 vW,vN; varying float vD; ${SKY} uniform sampler2D uScene; uniform vec2 uRes; uniform vec3 uTint; uniform float uWl,uK; void main(){ float sd=texture2D(uScene,gl_FragCoord.xy/uRes).a; if(sd<vD-.004) discard; vec3 V=normalize(cameraPosition-vW), N=normalize(vN)*(gl_FrontFacing?1.:-1.); float nv=clamp(dot(N,V),0.,1.); float f=pow(1.-nv,2.2); vec3 R=reflect(-V,N); vec3 c=mix(uTint*(.40+.35*uAmb),skyc(vec3(R.x,abs(R.y),R.z))*1.05,.35+.5*f); float a=.10+.62*f+.16*smoothstep(.55,.30,nv); vec3 H=normalize(V+uSunDir); float s=pow(max(dot(N,H),0.),220.)*7.+pow(max(dot(N,H),0.),30.)*.35; vec3 H2=normalize(V+normalize(vec3(-.6,.7,.35))); s+=pow(max(dot(N,H2),0.),60.)*.55; float uw=smoothstep(uWl+.02,uWl-.04,vW.y); a*=1.-uw*.55; s*=1.-uw*.8; ${side === THREE.BackSide ? 'a*=.55; s*=.4;' : ''} a*=uK; s*=uK; gl_FragColor=vec4(c*a+uSunCol*s*.32,a); }`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    const b = this.bottle = new THREE.Group(); this.glass = new THREE.Group(); const g1 = new THREE.Mesh(g, mk(THREE.BackSide)), g2 = new THREE.Mesh(g, mk(THREE.FrontSide)); g1.renderOrder = 7; g2.renderOrder = 8; this.glass.add(g1, g2); this.B.add(this.glass);
    const paper = new THREE.MeshStandardMaterial({ color: '#fff0d2', roughness: .8 }), rib = new THREE.MeshStandardMaterial({ color: '#ff5f6d', roughness: .45 }), cork = new THREE.MeshStandardMaterial({ color: '#c9935a', roughness: .85 });
    const spiral = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * 14, r = .105 - i / 60 * .055; spiral.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); } const sp = new THREE.BufferGeometry(), P = [], I = []; spiral.forEach((p, i) => { P.push(p.x, -.33, p.y, p.x, .22, p.y); if (i < 60) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }); sp.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sp.setIndex(I); sp.computeVertexNormals(); paper.side = THREE.DoubleSide; const roll = this.roll = new THREE.Mesh(sp, paper);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.111, .111, .07, 32, 1, true), rib); band.position.y = -.05; const hs = new THREE.Shape(); hs.moveTo(0, -.075); hs.bezierCurveTo(-.10, .0, -.075, .075, -.035, .072); hs.bezierCurveTo(-.012, .07, 0, .05, 0, .035); hs.bezierCurveTo(0, .05, .012, .07, .035, .072); hs.bezierCurveTo(.075, .075, .10, 0, 0, -.075); const hg = new THREE.ExtrudeGeometry(hs, { depth: .018, bevelEnabled: true, bevelSize: .010, bevelThickness: .010, bevelSegments: 4, curveSegments: 16 }); this.heartG = hg; const heart = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: '#e8334a', roughness: .3 })); heart.position.set(0, -.05, .115); heart.scale.setScalar(1.05); this.rollG = new THREE.Group(); this.rollG.add(roll, band, heart); this.cork = new THREE.Mesh(new THREE.CylinderGeometry(.072, .060, .17, 24), cork); this.cork.position.y = .575; this.cork.castShadow = true;
    // 影だけ落とす本体
    const sh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; b.add(this.rollG, this.cork, sh); this.A.add(b);
  }
  setTint(c) { this.glassU.uTint.value.set(c); }
  syncBottle() { const b = this.bottle; b.updateMatrixWorld(); this.glass.position.copy(b.position); this.glass.quaternion.copy(b.quaternion); this.glass.scale.copy(b.scale); this.glass.visible = b.visible; this.glassU.uWl.value = b.position.z > 6 ? -9 : (this.sea.depth(b.position.x, b.position.z) > .03 ? this.sea.level(b.position.x, b.position.z) : -9); }

  buildProps() {
    const A = this.A, B = this.B, m = this.mat;
    // 手紙を干す流木とひも
    for (const [x, z] of [[-6.15, .55], [-2.95, -3.05]]) this.sea.block(x, z, .16, 1.5);
    this.posts = [[-6.15, .55, .9, 1.05], [-2.95, -3.05, 2.4, 1.02]].map(([x, z, r, s]) => { const p = new THREE.Mesh(geom('post'), this.matWood); p.position.set(x, beach(x, z), z); p.rotation.y = r; p.scale.setScalar(s); p.castShadow = p.receiveShadow = true; A.add(p); return p; });
    const a = this.posts[0].position.clone().add(new V3(.03, 2.18, 0)), b = this.posts[1].position.clone().add(new V3(0, 2.12, 0)); this.ropeAt = t => { const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * .26; return p; }; this.ropeDir = b.clone().sub(a).normalize();
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => this.ropeAt(i / 12))), 60, .021, 8), new THREE.MeshStandardMaterial({ color: '#e9cf9c', roughness: .9 })); rope.castShadow = true; A.add(rope);
    for (const [p, t] of [[a, 0], [b, 1]]) { const k = new THREE.Mesh(new THREE.TorusGeometry(.115, .026, 8, 20), rope.material); k.position.copy(p); k.rotation.x = Math.PI / 2; k.position.y -= .01; A.add(k); const k2 = k.clone(); k2.position.y -= .045; A.add(k2); }
    // バケツ
    const pail = this.pail = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: '#f0503f', roughness: .32 }), wh = new THREE.MeshStandardMaterial({ color: '#fff2dc', roughness: .35 }); red.side = THREE.DoubleSide; const pg = new THREE.LatheGeometry([[0, .015], [.27, .0], [.285, .02], [.385, .58], [.415, .60], [.425, .625], [.405, .64], [.385, .625], [.365, .58], [.27, .04], [0, .035]].map(p => new THREE.Vector2(...p)), 44); const body = new THREE.Mesh(pg, red); body.castShadow = body.receiveShadow = true; const hd = new THREE.Mesh(new THREE.TorusGeometry(.40, .020, 10, 36, Math.PI), wh); hd.rotation.set(-1.95, 0, 0); hd.position.y = .60; hd.castShadow = true; const st = new THREE.Mesh(new THREE.TorusGeometry(.348, .014, 8, 44), wh); st.rotation.x = Math.PI / 2; st.position.y = .36; pail.add(body, hd, st); pail.position.set(-4.45, beach(-4.45, 3.6) - .02, 3.6); U.uBk.value.copy(pail.position); pail.rotation.set(.03, .5, -.05); A.add(pail); this.sea.block(-4.45, 3.6, .40, .9, true);
    const starD = new THREE.Mesh(geom('star'), m); starD.scale.setScalar(.42); starD.position.set(.05, .34, .325); starD.rotation.set(1.42, .1, 0); pail.add(starD);
    // たからもの（種類ごとのインスタンス）
    this.kinds = ['scallop', 'spiral', 'cowrie', 'star', 'glass']; const gl = new THREE.SphereGeometry(.14, 26, 18); { const p = gl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .16 * Math.sin(x * 19 + 1) * Math.cos(z * 15); p.setXYZ(i, x * k * 1.15, Math.sign(y) * Math.min(Math.abs(y), .075 + .02 * Math.sin(x * 14)), z * k * .9); } gl.computeVertexNormals(); }
    const inst = lo => this.kinds.map(k => { const G2 = k === 'glass' ? (lo ? glL : gl) : geom(k + (lo ? '_lo' : '')), im = new THREE.InstancedMesh(G2, k === 'glass' ? new THREE.MeshPhysicalMaterial({ roughness: .34, clearcoat: .5, clearcoatRoughness: .3 }) : this.mat, 70); im.count = 0; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; if (k === 'glass') { im.setColorAt(0, new THREE.Color()); } A.add(im); return im; });
    const glL = new THREE.SphereGeometry(.14, 12, 8); { const p = glL.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.15, Math.sign(p.getY(i)) * Math.min(Math.abs(p.getY(i)), .075), p.getZ(i) * .9); glL.computeVertexNormals(); }
    this.tm = [...inst(false), ...inst(true)];
    // 草
    const blade = []; const bl = (x, z, h, a, bend) => { const N = 5, P = [], I = [], C = []; for (let i = 0; i <= N; i++) { const t = i / N, w = (.024 * (1 - t * t) + .003) * (t < .1 ? .62 : 1), o = bend * t * t; const px = x + Math.cos(a) * o, pz = z + Math.sin(a) * o, y = h * (t - .18 * t * t * Math.abs(bend)); const fo = w * .9; P.push(px - Math.sin(a) * w, y, pz + Math.cos(a) * w, px - Math.cos(a) * fo, y - w * .2, pz - Math.sin(a) * fo, px + Math.sin(a) * w, y, pz - Math.cos(a) * w); const c = new THREE.Color().setHSL(.235 + .02 * rnd(), .42, .24 + .26 * t).toArray(), ao = .35 + .65 * t; C.push(...c, ao, ...c.map(v => v * .82), ao, ...c, ao); if (i < N) for (const o3 of [0, 1]) { const q = i * 3 + o3; I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals(); return g; };
    for (const [cx, cz, n, r] of [[-6.4, 4.7, 7, .7], [-7.6, 3.4, 5, .6], [4.9, 5.0, 6, .62], [6.4, 3.6, 7, .8], [7.9, 1.9, 5, .7], [8.6, 4.4, 6, 1.]]) for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(), q = Math.sqrt((i + .4) / n) * r, X = cx + Math.cos(a) * q, Z = cz + Math.sin(a) * q, H = rnd(.85, 1.35) * (1 - q / r * .32), m2 = 11 + Math.floor(rnd() * 5); for (let j = 0; j < m2; j++) { const w = j / m2 * 6.283 + rnd(-.3, .3), e = rnd(.01, .075), x = X + Math.cos(w) * e, z = Z + Math.sin(w) * e, g = bl(0, 0, H * rnd(.62, 1.05), w, rnd(.14, .52) * H); g.translate(x, Math.max(beach(X, Z), this.rockTop(X, Z)) - .05, z); blade.push(g); } }
    const gm = toyMat({ rough: .75, side: THREE.DoubleSide, rim: .1 }); gm.userData.u.uW = U.uTime; const gs = new THREE.Mesh(mergeGeometries(blade), gm); gs.castShadow = true; gs.receiveShadow = true; A.add(gs);
    // 虹
    const rb = new THREE.Mesh(new THREE.RingGeometry(9.2, 11.6, 96, 1, 0, Math.PI), new THREE.ShaderMaterial({ uniforms: this.rbU = { ...U, uK: { value: 0 }, uSweep: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vP; varying float vD; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); vD=gl_Position.w; }', fragmentShader: 'varying vec2 vP; varying float vD; uniform sampler2D uScene; uniform vec2 uRes; uniform float uK,uSweep; void main(){ float r=(length(vP)-9.2)/2.4; float a=atan(vP.y,vP.x)/3.14159; float sd=texture2D(uScene,gl_FragCoord.xy/uRes).a; if(sd<215.) discard; float hu=mix(.80,.0,smoothstep(.02,.98,r)); vec3 c=clamp(abs(fract(hu+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.); c=c*c*(3.-2.*c); c=c*vec3(1.,.86,1.)*.92+vec3(.10,.09,.10); float k=smoothstep(0.,.16,r)*smoothstep(1.,.84,r)*smoothstep(uSweep,uSweep-.10,1.-a)*uK*smoothstep(.0,.10,vP.y/10.); gl_FragColor=vec4(c,k*.62); }' })); rb.renderOrder = 0; rb.position.set(-2, -1.2, -30); rb.visible = false; this.rainbow = rb; B.add(rb);
    this.hand = creature('hand', this.matSoft); this.hand.visible = false; this.hand.userData.mesh.castShadow = false; A.add(this.hand);
  }
  // ---- 砂の状態：波が触れると濡れ、溝は水に消える。3フレームで一巡
  updateShore(dt) {
    const s = this.sea, { wet, carve, mark, shore } = this, r0 = this.shoreRow, r1 = r0 + SZ / 3; this.shoreRow = r1 >= SZ ? 0 : r1; const D = dt * 3, dry = D * .030, H = s.h, sx = SDX / DX;
    for (let j = r0; j < r1; j++) { const z = SZ0 + (j + .5) * SDZ, fz = (z - Z0) / DX - .5, J = fz | 0, t = fz - J; for (let i = 0; i < SX; i++) { const c = j * SX + i, fx = (SX0 + (i + .5) * SDX - X0) / DX - .5, I = fx | 0, u = fx - I, k = J * NX + I, h = (H[k] * (1 - u) + H[k + 1] * u) * (1 - t) + (H[k + NX] * (1 - u) + H[k + NX + 1] * u) * t;
      if (h > .006) { wet[c] = Math.min(1, wet[c] + D * 9); if (carve[c] > 0) { const w = Math.abs(s.w[k]); carve[c] = Math.max(0, carve[c] - D * (.10 + w * .62) * Math.min(1, h * 14)); } mark[c] *= 1 - Math.min(1, D * 5); }
      else { const w = wet[c]; wet[c] = Math.max(0, w - dry * (w > .55 ? 1 : .55)); if (carve[c] > .2 && w > .8) wet[c] = Math.min(1, w + dry * .8); }
      const q = c * 4; shore[q] = wet[c] * 255; shore[q + 1] = Math.min(1, carve[c]) * 255; shore[q + 2] = mark[c] * 255; shore[q + 3] = 255; } }
    this.tS.needsUpdate = true;
  }
  dig(x, z, r, k, soft = 1) { const i0 = Math.max(0, Math.floor((x - r * 1.6 - SX0) / SDX)), i1 = Math.min(SX - 1, Math.ceil((x + r * 1.6 - SX0) / SDX)), j0 = Math.max(0, Math.floor((z - r * 1.6 - SZ0) / SDZ)), j1 = Math.min(SZ - 1, Math.ceil((z + r * 1.6 - SZ0) / SDZ)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = SX0 + (i + .5) * SDX - x, Z = SZ0 + (j + .5) * SDZ - z, d = Math.sqrt(X * X + Z * Z) / r, c = j * SX + i; if (d < 1.6) this.carve[c] = Math.min(1, Math.max(this.carve[c], k * ss(1.25, .45, d))); } }
  /** 計算 → GPU 転送 */
  upload() {
    this.syncEnv();
    this.sea.pack(); this.tA.image.data = this.sea.texA; this.tA.needsUpdate = true; this.tB.needsUpdate = true; U.uPhase.value.set(this.sea.phase[0], this.sea.phase[1]);
    this.tR.image.data = this.rip.a; this.tR.needsUpdate = true;
    this.pools.forEach((p, i) => { this.poolTex[i].image.data = p.rip.a; this.poolTex[i].needsUpdate = true; const m = this.poolMesh[i]; m.position.y = p.level; m.userData.u.uFoam.value = p.foam; m.userData.u.uFill.value = p.fill; });
    this.dropMesh.userData.sync();
  }
}
