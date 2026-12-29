// 森の広場：空・山・光・木・茂み・小屋・ランタン・降る雪
import * as THREE from 'three';
import { TAU, PI, clamp, fbm, lch, mix, noise3, rng, sat, smooth, damp, GLSL_NOISE } from './util.js';
import { skin, E, C, Q, Parts } from './sdf.js';
import { baseHeight } from './snowfield.js';
import { snowMaterial } from './snowmat.js';

const V3 = THREE.Vector3, col = (...a) => new THREE.Color(...lch(...a)), mul = (c, k) => c.multiplyScalar(k);

// 時刻ごとの光：昼 → 夕方 → 青い夜。0..2 の連続値でつなぐ。
const PAL = [
  { sun: [-8.2, 6.6, 6.2], sunC: mul(col(.95, .075, 76), 3.9), sky: mul(col(.78, .095, 248), 1.1), gnd: mul(col(.84, .04, 235), .62), fog: col(.87, .035, 232), top: col(.7, .1, 243), hor: col(.93, .035, 215), glow: col(.93, .08, 80), rim: col(.95, .03, 230), scat: mul(col(.74, .07, 250), .1), aur: 0, star: 0, spark: 9, exp: 1.07 },
  { sun: [-10, 5.2, 4.8], sunC: mul(col(.88, .115, 62), 3.5), sky: mul(col(.7, .095, 272), 1.1), gnd: mul(col(.8, .05, 40), .7), fog: col(.8, .065, 35), top: col(.62, .1, 275), hor: col(.88, .1, 62), glow: col(.85, .15, 55), rim: col(.9, .09, 60), scat: mul(col(.66, .1, 285), .11), aur: 0, star: .1, spark: 8, exp: .95 },
  { sun: [-5.5, 10, 5.5], sunC: mul(col(.8, .085, 245), 1.2), sky: mul(col(.56, .12, 260), 1.05), gnd: mul(col(.5, .1, 280), .6), fog: col(.33, .085, 268), top: col(.17, .075, 275), hor: col(.4, .1, 258), glow: col(.5, .1, 200), rim: col(.72, .11, 235), scat: mul(col(.5, .13, 268), .08), aur: 1, star: 1, spark: 6, exp: 1.0 },
];

export class World {
  constructor(scene, field) {
    this.scene = scene; this.field = field; this.time = 0; this.hour = 0; this.hourTo = 0;
    this.shared = {
      uTime: { value: 0 }, uTime2: { value: 0 }, uSunV: { value: new V3() }, uSunW: { value: new V3() }, uScatter: { value: new THREE.Color() }, uRim: { value: new THREE.Color() },
      uSpark: { value: 8 }, uLampOn: { value: 0 }, uLamps: { value: Array.from({ length: 17 }, () => new THREE.Vector4()) }, uLampC: { value: Array.from({ length: 17 }, () => new THREE.Color()) }, uPad: { value: new THREE.Vector4(0, -1.4, 1.4, 0) }, uGlowUp: { value: 0 },
    };
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true;
    const sc = this.sun.shadow; sc.mapSize.set(2048, 2048); Object.assign(sc.camera, { left: -12.5, right: 12.5, top: 13, bottom: -10, near: 1, far: 52 }); sc.normalBias = .035; sc.bias = -.0004; sc.radius = 3.2;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    this.fill = new THREE.PointLight(col(.86, .1, 65), 0, 26, 1.5); this.fill.position.set(-1.5, 5.5, 5.2);
    scene.add(this.sun, this.sun.target, this.hemi, this.fill);
    scene.fog = new THREE.Fog(0xffffff, 24, 78);
    this.makeSky(); this.makeGround(); this.makeTrees(); this.makeBushes(); this.makeLanterns(); this.makeCabin(); this.makeSnowfall();
    this.setHour(0);
  }

  makeSky() {
    this.skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uSunW: this.shared.uSunW, uTime: this.shared.uTime, uAur: { value: 0 }, uStar: { value: 0 }, uBurst: { value: 0 } };
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.skyU,
      vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
      fragmentShader: `varying vec3 vD; uniform vec3 uTop,uHor,uGlow,uFog,uSunW; uniform float uTime,uAur,uStar,uBurst;
${GLSL_NOISE}
float f1(float x){ return vn3(vec3(x,3.7,1.3)); }
void main(){
 vec3 d=normalize(vD); float h=d.y, az=atan(d.x,-d.z);
 vec3 c=mix(uHor,uTop,pow(clamp(h*2.6,0.,1.),.62));
 float s=max(dot(normalize(d*vec3(1.,.8,1.)),normalize(vec3(uSunW.x,.12*abs(uSunW.x),-6.))),0.);
 c+=uGlow*(pow(s,6.)*.22+pow(s,60.)*.3);
 // うすい雲
 float cl=vn3(vec3(d.x*4.+uTime*.012,h*17.,d.z*4.))*.6+vn3(vec3(d.x*9.+uTime*.02,h*38.,d.z*9.))*.4;
 c=mix(c,mix(uHor,vec3(1.),.35),smoothstep(.55,.85,cl)*.45*(1.-uAur*.85)*smoothstep(0.,.1,h));
 // 星
 if(uStar>.01){ vec3 q=d*90.; vec3 id=floor(q); float r=h31(id); float tw=.6+.4*sin(uTime*(1.+r*3.)+r*40.);
  c+=uStar*step(.965,r)*smoothstep(.34,.0,length(fract(q)-.5))*tw*vec3(1.,.95,.85)*1.3*smoothstep(.04,.2,h); }
 // オーロラ：薄い膜を高さ方向に積み重ねる
 if(uAur>.01&&h>.015){ vec3 a=vec3(0.); 
  float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<24;i++){ float t=(float(i)+jt)/24.; float hh=1.+t*.75; vec2 p=d.xz/(h+.1)*hh*.36; p.x+=sin(p.y*1.7+uTime*.11)*.5;
   float n=vn3(vec3(p.x*1.15+uTime*.03,p.y*.55-uTime*.022,uTime*.035)); float b=pow(1.-abs(n-.5)*2.,17.);
   float ray=.55+.45*vn3(vec3(p*vec2(7.,2.2),uTime*.16));
   vec3 k=mix(vec3(.12,.95,.55),mix(vec3(.2,.55,1.),vec3(1.,.36,.85),smoothstep(.45,1.,t)),smoothstep(.1,.6,t));
   a+=k*b*ray*(1.-t*.72)*exp(-t*1.1); }
  c+=a*.17*uAur*(1.+uBurst*.35)*smoothstep(.015,.12,h); }
 // 雪山と遠い森
 for(int k=0;k<2;k++){ float fk=float(k); float x=az*(4.2-fk*1.1)+fk*13.+5.; float m=(.066-.022*fk)*(.3+f1(x*.9)+.42*f1(x*2.3)+.12*f1(x*6.)+.03*f1(x*17.));
  float e=.012; float m2=(.066-.022*fk)*(.3+f1((x+e*9.)*.9)+.42*f1((x+e*9.)*2.3)+.12*f1((x+e*9.)*6.)+.03*f1((x+e*9.)*17.));
  float in1=smoothstep(m+.0022,m,h); float sh=smoothstep(-.006,.006,m2-m+.006*(vn3(vec3(x*5.,h*60.,2.))-.5));
  vec3 lit=mix(uHor,vec3(1.),.42*(1.-uAur*.75))*1.02, dk=mix(uTop,uHor,.45)*.9; vec3 mc=mix(dk,lit,sh*.85*(1.-uAur*.75)); mc=mix(mc,uFog,.35+.35*smoothstep(m,0.,h)-.1*fk); c=mix(c,mc,in1); }
 float tr=.012+.010*f1(az*9.)+.013*abs(fract(az*34.+f1(az*12.))-.5)*2.*(.4+f1(az*60.));
 c=mix(c,mix(uFog*.62,uFog,.45),smoothstep(tr+.002,tr,h));
 c=mix(c,uFog,smoothstep(.012,-.02,h));
 gl_FragColor=vec4(c,1.);
}` });
    const g = new THREE.SphereGeometry(140, 48, 24); this.sky = new THREE.Mesh(g, m); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
  }

  makeGround() {
    // 手前と遊び場を細かく、遠くは粗く
    const nx = 230, nz = 190, pos = new Float32Array((nx + 1) * (nz + 1) * 3), idx = [];
    const X = u => { const s = u * 2 - 1; return Math.sign(s) * (Math.abs(s) * 13 + 57 * Math.pow(Math.max(0, Math.abs(s) - .55) / .45, 3)); };
    const Z = v => { const s = v * 2 - 1; return 1.2 + (s < 0 ? s * 10 - 60 * Math.pow(Math.max(0, -s - .6) / .4, 3) : s * 11 + 8 * Math.pow(Math.max(0, s - .7) / .3, 2)); };
    for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X(i / nx), z = Z(j / nz); pos[k++] = x; pos[k++] = baseHeight(x, z); pos[k++] = z; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    this.ground = new THREE.Mesh(g, snowMaterial(this.shared, 'ground', this.field.tex)); this.ground.receiveShadow = true; this.ground.frustumCulled = false;
    this.scene.add(this.ground);
    this.mixed = snowMaterial(this.shared, 'mixed');
  }

  // 雪をかぶった針葉樹。段ごとに枝のひだを作り、上に厚い雪を載せる。
  treeGeo(seed, seg, tiers) {
    const r = rng(seed), pos = [], c = [], sn = [], idx = [];
    const g0 = lch(.42, .075, 165), g1 = lch(.33, .06, 175), g2 = lch(.52, .085, 155), wood = lch(.4, .05, 50);
    const grid = (rows, f) => { const o = pos.length / 3; for (let j = 0; j < rows; j++) for (let i = 0; i <= seg; i++) f(j / (rows - 1), i / seg * TAU); for (let j = 0; j < rows - 1; j++) for (let i = 0; i < seg; i++) { const a = o + j * (seg + 1) + i, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } };
    grid(3, (t, a) => { const R = mix(.17, .12, t); pos.push(Math.cos(a) * R, t * .9 - .3, Math.sin(a) * R); c.push(...wood); sn.push(0, 0); });
    for (let q = 0; q < tiers; q++) {
      const u = q / (tiers - 1), R = mix(1.32, .34, Math.pow(u, .82)), H = mix(1.15, .82, u), top = .45 + mix(1.05, 4.15, Math.pow(u, .93)) + H * .1, N = Math.round(mix(8, 5, u)), ph = r() * TAU, lx = (r() - .5) * .12, lz = (r() - .5) * .12, sd = r() * 90;
      const shape = (t, a, lift) => {
        const lobe = Math.pow(.5 + .5 * Math.cos(N * a + ph), .7), w = noise3(Math.cos(a) * 1.6 + sd, Math.sin(a) * 1.6, q) * .13;
        const rad = R * t * (1 - .2 * t * t * (1 - lobe) + w * t), y = top - H * (.34 * t + .66 * Math.pow(t, 1.9)) - .1 * R * t * t * lobe;
        return [Math.cos(a) * rad + lx * t, y + lift, Math.sin(a) * rad + lz * t, lobe];
      };
      grid(5, (t, a) => { const s = shape(t, a, 0), k = .82 + .28 * r(); pos.push(s[0], s[1], s[2]); const g = t > .85 ? g2 : g0; c.push(g[0] * k, g[1] * k, g[2] * k); sn.push(0, 0); });
      grid(2, (t, a) => { const s = shape(1 - t * .7, a, -.04 - t * .1); pos.push(s[0], s[1], s[2]); c.push(...g1.map(v => v * (.8 - .45 * t))); sn.push(0, 0); });
      grid(7, (t, a) => { // 雪の布団：縁が丸く垂れる
        const ex = .84 + .1 * (Math.pow(.5 + .5 * Math.cos(N * a + ph), .7) * 2 - 1) + .13 * noise3(Math.cos(a) * 2.4 + sd, Math.sin(a) * 2.4, 7), th = mix(.17, .1, u) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 5))) + .012, s = shape(t * ex, a, th - .02);
        pos.push(s[0], s[1], s[2]); c.push(.86, .9, .96); sn.push(1, th + .03);
      });
    }
    return this.mixedGeo(pos, c, sn, idx);
  }
  mixedGeo(pos, c, sn, idx) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aSnow', new THREE.Float32BufferAttribute(sn, 2)); g.setIndex(idx);
    g.computeVertexNormals(); const n = g.attributes.normal; // 先端の潰れた三角形は法線がゼロになるので上向きに直す
    for (let i = 0; i < n.count; i++) if (Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) < .5) n.setXYZ(i, 0, 1, 0);
    return g;
  }
  makeTrees() {
    const r = rng(21), spots = [];
    const fixed = [[-2.9, -8.1, 1.42], [2.9, -8.3, 1.36], [-11.2, -4.6, 1.38], [11.2, -4.6, 1.4], [-5.6, -8.0, 1.12], [6.2, -7.7, 1.08], [-8.8, -6.4, 1.25], [9.0, -6.6, 1.2], [-11.4, -.9, 1.16], [11.5, -.8, 1.2], [-11.6, 3.0, 1.3], [11.7, 3.2, 1.25], [0.1, -10.2, 1.2], [-13.9, 8.4, 1.3], [-16.2, 4.6, 1.45]];
    for (const [x, z, s] of fixed) spots.push({ x, z, s, near: 1 });
    for (let i = 0; i < 2600 && spots.length < 104; i++) {
      const a = r() * TAU, q = mix(1.28, 4.3, Math.pow(r(), .7)), x = Math.cos(a) * q * 10.4, z = Math.sin(a) * q * 8 - .4;
      if (z > 4.5 || Math.hypot(x - 6.3, (z + 12.6) * .8) < 3.1 || z > 0 && Math.abs(x) < 12.5) continue;
      const s = .85 + r() * .75; if (spots.some(p => Math.hypot(p.x - x, p.z - z) < 1.7 + q * .28)) continue;
      spots.push({ x, z, s, near: q < 1.9 && z > -13 ? 1 : 0 });
    }
    this.trees = []; const geos = [[this.treeGeo(3, 56, 7), 1], [this.treeGeo(8, 56, 6), 1], [this.treeGeo(5, 24, 5), 0]], M = new THREE.Matrix4(), q = new THREE.Quaternion();
    geos.forEach(([g, near], gi) => {
      const list = spots.filter((p, i) => near ? p.near && i % 2 === gi : !p.near), im = new THREE.InstancedMesh(g, this.mixed, list.length), st = new Float32Array(list.length * 4);
      list.forEach((p, i) => {
        p.y = baseHeight(p.x, p.z) - .12; q.setFromAxisAngle(new V3(0, 1, 0), r() * TAU); const s = p.s;
        im.setMatrixAt(i, M.compose(new V3(p.x, p.y, p.z), q, new V3(s, s * (1 + r() * .16), s)));
        st.set([1, 0, r(), r()], i * 4); this.trees.push({ ...p, im, i, snow: 1, shake: 0, h: 4.6 * s });
      });
      const at = new THREE.InstancedBufferAttribute(st, 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aState', at);
      im.castShadow = !!near; im.receiveShadow = !!near; im.frustumCulled = false;
      im.customDepthMaterial = undefined; this.scene.add(im);
    });
  }
  shakeTree(t) { if (t.snow < .35) { t.shake = 1; return false; } t.shake = 1; t.drop = 1; return true; }

  makeBushes() {
    const r = rng(77), make = seed => {
      const q = rng(seed), g = lch(.45, .07, 160), P = [];
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + q(), d = .42 + q() * .16; P.push(E([Math.cos(a) * d * 1.25, .3 + q() * .1, Math.sin(a) * d * .75], [.4 + q() * .1, .38 + q() * .08, .36], g, 0, { k: .1 })); }
      P.push(E([0, .48, 0], [.55, .42, .42], g, 0, { k: .12 }));
      const s = skin(P, [], .075), n = s.pos.length / 3, sn = new Float32Array(n * 2), pos = s.pos;
      for (let i = 0; i < n; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ny = s.nor[i * 3 + 1], m = smooth(.12, .42, ny + .3 * noise3(x * 4 + seed, y * 4, z * 4)), th = .11 * m, l = noise3(x * 11, y * 11, z * 11) * .035 * (1 - m);
        pos[i * 3] += s.nor[i * 3] * (th + l); pos[i * 3 + 1] += ny * (th + l); pos[i * 3 + 2] += s.nor[i * 3 + 2] * (th + l); sn[i * 2] = m; sn[i * 2 + 1] = th;
      }
      return this.mixedGeo(Array.from(pos), Array.from(s.col), Array.from(sn), s.idx);
    };
    this.bushSpots = [[-8.6, .9, 1.02], [-8.3, -1.7, .98], [-6.9, -4.0, 1.08], [-4.6, -5.5, 1.0], [-2.2, -6.3, .92], [0, -6.6, 1.02], [2.2, -6.3, .95], [4.6, -5.5, 1.04], [6.9, -4.0, 1.0], [8.3, -1.7, 1.06], [8.6, .9, .98]];
    const all = [...this.bushSpots, [-10.4, -2.6, 1.3], [10.3, -2.9, 1.25], [-9.8, 3.9, 1.1], [9.9, 4.1, 1.15], [-7.4, -6.3, 1.1], [7.6, -6.2, 1.05]], geos = [make(1), make(6)], M = new THREE.Matrix4(), q = new THREE.Quaternion();
    this.bushes = [];
    geos.forEach((g, gi) => {
      const list = all.filter((_, i) => i % 2 === gi), im = new THREE.InstancedMesh(g, this.mixed, list.length), st = new Float32Array(list.length * 4);
      list.forEach(([x, z, s], i) => { q.setFromAxisAngle(new V3(0, 1, 0), (r() - .5) * .8); im.setMatrixAt(i, M.compose(new V3(x, baseHeight(x, z) - .08, z), q, new V3(s, s, s))); st.set([1, 0, r(), r()], i * 4); this.bushes.push({ x, z, y: baseHeight(x, z), im, i, snow: 1, shake: 0, h: .9 * s, small: 1 }); });
      const at = new THREE.InstancedBufferAttribute(st, 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aState', at);
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.scene.add(im);
    });
  }

  // 枝から枝へ渡したランタン。集まった動物の数だけ灯る。
  makeLanterns() {
    const span = (a, b, sag, t) => new V3(mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t));
    const L = [[-10.9, 5.5, -4.5], [-2.8, 6.2, -7.4]], Rr = [[2.8, 6.1, -7.5], [10.9, 5.5, -4.5]];
    this.ropeAt = (side, t) => side < 0 ? span(L[0], L[1], 1.25, t) : span(Rr[0], Rr[1], 1.25, t);
    const P = new Parts();
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 30; i++) pts.push(this.ropeAt(s, i / 30).toArray()); P.tube(pts, .022, lch(.36, .04, 55), 0, { seg: 6 }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.nor, 3)); g.setIndex(P.idx);
    const rope = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col(.4, .04, 55), roughness: .9 })); rope.castShadow = true; this.scene.add(rope);
    // ガラスの丸い実＋金具
    const glass = new THREE.SphereGeometry(.23, 20, 16); glass.scale(1.08, 1.2, 1.08); glass.translate(0, -.36, 0);
    const top = new THREE.CylinderGeometry(.07, .1, .12, 12); top.translate(0, -.08, 0);
    const hues = [70, 25, 350, 145, 85, 230, 40, 320, 100];
    this.lanterns = [];
    this.lampU = { uTime: this.shared.uTime };
    const mG = new THREE.MeshStandardMaterial({ roughness: .22, metalness: 0 });
    mG.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLit; varying float vLit; varying vec3 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit=aLit; vC=instanceColor;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit; varying vec3 vC;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb=mix(vC*.38+vec3(.24,.26,.3),vC,vLit);')
        .replace('#include <opaque_fragment>', 'float cf=max(dot(normal,normalize(vViewPosition)),0.); outgoingLight+=pow(vLit,1.7)*mix(vC,vec3(1.,.93,.75),.05+.6*pow(cf,4.))*(.75+1.5*pow(cf,2.));\n#include <opaque_fragment>');
    };
    this.glass = new THREE.InstancedMesh(glass, mG, 17); this.caps = new THREE.InstancedMesh(top, new THREE.MeshStandardMaterial({ color: col(.55, .07, 75), roughness: .45, metalness: .3 }), 17);
    this.litAttr = new THREE.InstancedBufferAttribute(new Float32Array(17), 1); this.litAttr.setUsage(THREE.DynamicDrawUsage); glass.setAttribute('aLit', this.litAttr);
    for (let i = 0; i < 17; i++) {
      const s = i % 2 ? 1 : -1, k = i >> 1, n = s < 0 ? 9 : 8, t = (n - k - .25) / (n + .5), p = this.ropeAt(s, s < 0 ? t : 1 - t), c = col(.86, .15, hues[i % 9]);
      this.lanterns.push({ p, c, lit: 0, to: 0, pop: 0, seed: i * 1.7 }); this.glass.setColorAt(i, c); this.shared.uLampC.value[i].copy(c).lerp(col(.85, .13, 65), .45);
    }
    this.glass.frustumCulled = this.caps.frustumCulled = false; this.glass.castShadow = true; this.scene.add(this.glass, this.caps);
  }
  light(i, on = 1) { const l = this.lanterns[i]; if (on && l.to < on) l.pop = 1; l.to = on; }

  makeCabin() {
    const w = lch(.52, .075, 55), w2 = lch(.42, .06, 50), sn = [.86, .9, .96], st = lch(.6, .02, 60);
    const P = [Q([0, .75, 0], [1.25, .78, .95], .06, w, 0), Q([0, 1.5, 0], [.98, .5, .9], .3, w, 0, { k: .1 }),
      Q([-.72, 1.83, 0], [.98, .13, 1.2], .12, sn, 1, { rot: [0, 0, .74], k: .1, kc: .01 }), Q([.72, 1.83, 0], [.98, .13, 1.2], .12, sn, 1, { rot: [0, 0, -.74], k: .22, kc: .01 }),
      Q([.62, 2.45, -.3], [.2, .45, .2], .04, st, 0, { k: .02, kc: .01 }), E([.62, 2.92, -.3], [.27, .12, .27], sn, 1, { k: .03, kc: .01 }),
      Q([.38, .55, .95], [.31, .56, .07], .06, w2, 0, { kc: .006 }), E([0, 0, .5], [2, .2, 1.4], sn, 1, { k: .25, kc: .05 })];
    const s = skin(P, [{ any: 1, col: w2, f: (x, y, z) => y < 1.35 && y > .18 && Math.abs(y * 5.2 - Math.round(y * 5.2)) < .09 ? .8 : 0 }], .068), n = s.pos.length / 3, a = [];
    for (let i = 0; i < n; i++) a.push(s.col[i * 3 + 2] > .5 ? 1 : 0, .02);
    const g = new THREE.Group(), m = new THREE.Mesh(this.mixedGeo(Array.from(s.pos), Array.from(s.col), a, s.idx), this.mixed); m.castShadow = m.receiveShadow = true; g.add(m);
    this.winMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const [x, y, sx, sy] of [[-.5, .86, .52, .5], [0, 1.72, .36, .36]]) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), this.winMat); pane.position.set(x, y, y > 1.5 ? .925 : .965); g.add(pane);
      const f = new THREE.MeshStandardMaterial({ color: col(.88, .03, 80), roughness: .8 });
      for (const [fx, fy, w0, h0] of [[0, sy / 2, sx + .1, .06], [0, -sy / 2, sx + .1, .06], [sx / 2, 0, .06, sy], [-sx / 2, 0, .06, sy], [0, 0, .035, sy], [0, 0, sx, .035]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, .07), f); b.position.set(x + fx, y + fy, y > 1.5 ? .94 : .985); g.add(b); }
    }
    const x = 6.3, z = -12.4; g.position.set(x, baseHeight(x, z) - .12, z); g.rotation.y = -.34; g.scale.setScalar(1.35); this.scene.add(g); this.cabin = g;
    this.chimney = g.localToWorld(new V3(.62, 3.05, -.3).clone()); g.updateMatrixWorld(true); this.chimney = new V3(.62, 3.05, -.3).applyMatrix4(g.matrixWorld);
  }

  makeSnowfall() {
    const n = 1500, r = rng(4), p = new Float32Array(n * 3), s = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { p[i * 3] = r(); p[i * 3 + 1] = r(); p[i * 3 + 2] = r(); s[i * 2] = r(); s[i * 2 + 1] = r(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(s, 2));
    this.fallU = { uTime: this.shared.uTime, uPx: { value: 1 }, uC: { value: new THREE.Color(1, 1, 1) }, uAmt: { value: 1 } };
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.fallU,
      vertexShader: `attribute vec2 aR; uniform float uTime,uPx,uAmt; varying float vA;
void main(){ float sp=.55+aR.x*.75; vec3 p=position; p.y=fract(p.y-uTime*sp*.075); p.x=fract(p.x+uTime*.006*(aR.y-.3)+sin(uTime*(.35+aR.y*.5)+aR.x*40.)*.012); p.z=fract(p.z+sin(uTime*(.3+aR.x*.5)+aR.y*40.)*.012);
 vec3 w=vec3((p.x-.5)*34.,p.y*13.-.3,p.z*31.-15.);
 vec4 mv=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mv; float d=-mv.z;
 float size=(.045+.075*aR.y*aR.y); gl_PointSize=clamp(uPx*size/d,1.5,uPx*.022);
 vA=smoothstep(1.5,5.,d)*(.55+.45*aR.x)*smoothstep(0.,.06,p.y)*smoothstep(1.,.9,p.y)*step(aR.x*.6+aR.y*.4,uAmt)*mix(1.,.45,smoothstep(9.,4.,d)); }`,
      fragmentShader: 'varying float vA; uniform vec3 uC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.25,d); if(a*vA<.01) discard; gl_FragColor=vec4(uC,a*vA*.9); }' });
    this.fall = new THREE.Points(g, m); this.fall.frustumCulled = false; this.fall.renderOrder = 5; this.scene.add(this.fall);
  }

  setHour(h) {
    this.hour = h; const i = clamp(Math.floor(h), 0, 1), t = h - i, a = PAL[i], b = PAL[i + 1], S = this.shared, c = (k, o) => o.copy(a[k]).lerp(b[k], t), f = k => mix(a[k], b[k], t);
    this.sun.position.set(...a.sun.map((v, q) => mix(v, b.sun[q], t))).normalize(); S.uSunW.value.copy(this.sun.position).multiplyScalar(10); this.sun.position.multiplyScalar(22);
    this.sun.target.position.set(0, 0, 0); c('sunC', this.sun.color); c('sky', this.hemi.color); c('gnd', this.hemi.groundColor); c('fog', this.scene.fog.color);
    c('rim', S.uRim.value); c('scat', S.uScatter.value); S.uSpark.value = f('spark');
    c('top', this.skyU.uTop.value); c('hor', this.skyU.uHor.value); c('glow', this.skyU.uGlow.value); this.skyU.uFog.value.copy(this.scene.fog.color); this.skyU.uAur.value = f('aur'); this.skyU.uStar.value = f('star');
    this.exposure = f('exp'); this.night = smooth(.9, 1.9, h);
    this.winMat.color.copy(col(.8, .13, 72)).multiplyScalar(mix(.75, 2.6, smooth(.4, 1.6, h))); this.fallU.uC.value.set(1, 1, 1).lerp(col(.85, .05, 260), this.night * .5);
  }

  update(dt, camera, fx) {
    this.time += dt; const S = this.shared; S.uTime.value = S.uTime2.value = this.time;
    if (Math.abs(this.hourTo - this.hour) > .0005) this.setHour(this.hour + clamp(this.hourTo - this.hour, -dt * .22, dt * .16));
    S.uSunV.value.copy(S.uSunW.value).normalize().transformDirection(camera.matrixWorldInverse); this.sky.position.copy(camera.position);
    // 灯り
    let on = 0, any = 0; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    this.lanterns.forEach((l, i) => {
      l.lit = damp(l.lit, l.to, 4, dt); l.pop = Math.max(0, l.pop - dt * .9); on += l.lit; any = Math.max(any, l.lit);
      const fl = 1 + .06 * Math.sin(this.time * 5.3 + l.seed * 3) + .04 * Math.sin(this.time * 11.7 + l.seed), k = 1 + .55 * Math.sin(Math.min(1, l.pop) * PI) * l.pop;
      e.set(Math.sin(this.time * 1.3 + l.seed) * .06, 0, Math.sin(this.time * .95 + l.seed * 2) * .09 + Math.sin(l.pop * 18) * l.pop * .35); M.compose(l.p, q.setFromEuler(e), new V3(k, k, k));
      this.glass.setMatrixAt(i, M); this.caps.setMatrixAt(i, M); this.litAttr.array[i] = l.lit * fl * (1 + l.pop * 1.2) * mix(.55, 1.25, this.night);
      S.uLamps.value[i].set(l.p.x * .8, l.p.y - 1.4, l.p.z + 1.2, l.lit * fl * (.5 + l.pop * 1.4));
    });
    this.glass.instanceMatrix.needsUpdate = this.caps.instanceMatrix.needsUpdate = this.litAttr.needsUpdate = true;
    S.uLampOn.value = any * mix(.1, 1.0, this.night); this.fill.intensity = (4.5 + on * .55) * this.night; S.uGlowUp.value = .42 * this.night;
    // 揺れた木から雪が落ち、また積もる
    for (const list of [this.trees, this.bushes]) for (const t of list) {
      if (t.shake <= 0 && t.snow >= 1) continue;
      if (t.drop) {
        t.drop -= dt * 1.8; t.snow = Math.max(.12, t.snow - dt * 1.7);
        if (fx) for (let i = 0; i < (t.small ? 2 : 5); i++) { const a = Math.random() * TAU, h = Math.random(), R = (1 - h) * 1.25 * (t.h / 4.6) + .25; fx.lump(t.x + Math.cos(a) * R, t.y + .5 + h * t.h * .85, t.z + Math.sin(a) * R, Math.cos(a) * .7, -.4, Math.sin(a) * .7, .06 + Math.random() * .13); fx.puff(t.x + Math.cos(a) * R, t.y + .4 + h * t.h * .8, t.z + Math.sin(a) * R, Math.cos(a) * .4, -1.2, Math.sin(a) * .4, .7 + Math.random() * .6, 1.2); }
        if (t.drop <= 0) t.drop = 0;
      } else t.snow = Math.min(1, t.snow + dt * .018);
      t.shake = Math.max(0, t.shake - dt * 1.1);
      const A = t.im.geometry.attributes.aState; A.array[t.i * 4] = t.snow; A.array[t.i * 4 + 1] = t.shake * t.shake; A.needsUpdate = true;
    }
  }
}
