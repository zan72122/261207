'use strict';
/* くもの ケーキやさん — 雲を あつめて、ひつじの パティシエと つくる 空のケーキ。
   形はすべて計算で作り、音はすべて Web Audio で合成する。
   読みこみ順： three → sdf → core → animals → cake → decos → world → audio → game → main */

// ───────────────────────── 1. 小さな道具 ─────────────────────────
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
let _seed = (Date.now() ^ 0x5f3759df) >>> 0;
const params = new URLSearchParams(location.search);
if (params.has('seed')) _seed = (+params.get('seed') || 1) >>> 0;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = rng(_seed);
const rr = (a, b) => a + (b - a) * rnd();
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

class Spring { // ふわっと行きすぎて戻る値
  constructor(v = 0, k = 120, c = 12) { this.x = v; this.v = 0; this.k = k; this.c = c; }
  step(target, dt) {
    const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
    for (let i = 0; i < n; i++) { this.v += ((target - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; }
    return this.x;
  }
}

// ───────────────────────── 2. 画面と品質 ─────────────────────────
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1.43, .3, 520);
const quality = { max: Math.min(window.devicePixelRatio || 1, 2), dpr: 1, acc: 0, n: 0, cool: 0, half: false, up: false };
quality.dpr = quality.max;
let W = 1, H = 1;
function resize() {
  W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
  renderer.setPixelRatio(quality.dpr); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 250));
// 重い端末では、描画の細かさだけを下げて動きのなめらかさを守る
function tuneQuality(dt) {
  if (params.has('q') || document.hidden) return;
  if (dt > .25) return;
  quality.acc += dt; quality.n++;
  if (quality.n < 50) return;
  const avg = quality.acc / quality.n; quality.acc = 0; quality.n = 0;
  if (avg > .0215) { // まず影を1こま おきに、それでも重ければ細かさを下げる
    if (!quality.half) quality.half = true; else if (quality.dpr > 1) { if (quality.up) { quality.max = quality.dpr - .25; quality.up = false; } quality.dpr = Math.max(1, quality.dpr - .25); quality.cool = 20; resize(); }
  } else if (avg < .0174 && quality.dpr < quality.max && --quality.cool < 0) { quality.dpr = Math.min(quality.max, quality.dpr + .25); quality.up = true; quality.cool = 30; resize(); }
}
if (params.has('q')) quality.dpr = +params.get('q') || 1;
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => location.reload());

// ───────────────────────── 3. 時間帯の色 ─────────────────────────
// 朝 → ゆうやけ → よる。ケーキを1つ しあげるごとに、次の時間帯へ移る
const PAL = [
  { top: 0x4a9df0, mid: 0x9ad6fb, hor: 0xf3f0fa, glow: 0xfff2d2, sun: 0xfff2dc, sunI: 2.5, hs: 0xe2ecff, hg: 0xf0d9e4, hemiI: 1.55, fill: 0xffd3e4, fillI: .55,
    fog: 0xd6e9fc, cloudL: 0xffffff, cloudS: 0x9db6f4, cloudR: 0xffe6e2, star: 0, night: 0, env: .55, sunDir: [-.52, .74, .62], sky2: 0xc6e4fd },
  { top: 0x6f6fd6, mid: 0xffa6bb, hor: 0xffe2ae, glow: 0xffd590, sun: 0xffecd2, sunI: 2.7, hs: 0xfff6f4, hg: 0xdcc4e2, hemiI: 1.5, fill: 0xc4b4ff, fillI: .8, envW: .5,
    fog: 0xecc6e6, cloudL: 0xfff0e6, cloudS: 0xa582da, cloudR: 0xffd8a2, star: .15, night: .2, env: .5, sunDir: [-.62, .55, .62], sky2: 0xffc0b4 },
  { top: 0x1c2468, mid: 0x5560c2, hor: 0xd0a8e6, glow: 0xe4e6ff, sun: 0xd2dcff, sunI: 1.85, hs: 0x9aa6f4, hg: 0x7a74b4, hemiI: 1.5, fill: 0xffbfdc, fillI: .75,
    fog: 0x9490d8, cloudL: 0xdde0ff, cloudS: 0x6062ba, cloudR: 0xffdcf4, star: 1, night: 1, env: .42, sunDir: [-.45, .8, .55], sky2: 0xa294e4 },
].map((p) => { const o = {}; for (const k in p) o[k] = (typeof p[k] === 'number' && p[k] > 255) ? hex(p[k]) : (Array.isArray(p[k]) ? V3(...p[k]).normalize() : p[k]); return o; });
const pal = {}; for (const k in PAL[0]) pal[k] = PAL[0][k].clone ? PAL[0][k].clone() : PAL[0][k];
const todState = { from: 0, to: 0, t: 1 };
function mixPal(a, b, t) { for (const k in a) { if (a[k].isColor) pal[k].copy(a[k]).lerp(b[k], t); else if (a[k].isVector3) pal[k].copy(a[k]).lerp(b[k], t).normalize(); else pal[k] = lerp(a[k], b[k], t); } }

// ───────────────────────── 4. 空・光・映りこみ ─────────────────────────
const U = { // 全体で共有する uniform
  time: { value: 0 }, wind: { value: .5 }, sunDir: { value: pal.sunDir }, cloudL: { value: pal.cloudL }, cloudS: { value: pal.cloudS }, cloudR: { value: pal.cloudR },
  fogC: { value: pal.fog }, night: { value: 0 }, sheen: { value: hex(0xffffff) },
};
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: pal.top }, mid: { value: pal.mid }, hor: { value: pal.hor }, glow: { value: pal.glow }, sky2: { value: pal.sky2 }, fogC: U.fogC, sunDir: { value: V3(.215, .235, -1).normalize() }, star: { value: 0 }, alt: { value: 0 }, disc: { value: 0 }, night: U.night, time: U.time },
  vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `varying vec3 vD; uniform vec3 top,mid,hor,glow,sky2,sunDir,fogC; uniform float star,alt,time,disc,night;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float h1(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  void main(){ vec3 d = normalize(vD); float y = d.y + alt*.12;
    vec3 c = mix(hor, sky2, smoothstep(-.02,.10,y)*.55);
    c = mix(c, mid, smoothstep(-.01,.15,y)); c = mix(c, top, smoothstep(.08,.55,y)); c = mix(fogC, c, smoothstep(-.10,.015,y));
    { vec2 q = vec2(atan(d.x,-d.z)*3.2+time*.004, d.y*17.-d.x*1.5); float n = vn(q)*.5+vn(q*2.1+3.)*.3+vn(q*4.3+7.)*.2; c = mix(c, mix(hor,glow,.4)*1.08, smoothstep(.52,.86,n)*smoothstep(.02,.12,y)*smoothstep(.62,.26,y)*.42); }
    float s = max(dot(d,sunDir),0.);
    c += glow*(pow(s,8.)*.14 + pow(s,90.)*.34 + pow(s,700.)*.35)*disc; { float ph = smoothstep(.99885,.9991,s)*disc; vec3 a = normalize(cross(sunDir,vec3(0,1,0))), b2 = cross(a,sunDir); vec2 m = vec2(dot(d,a),dot(d,b2))/.0425; float cr = smoothstep(.24,.15,length(m-vec2(.3,.25)))+smoothstep(.17,.1,length(m-vec2(-.35,-.1)))+smoothstep(.13,.07,length(m-vec2(.12,-.45))); c = mix(c, vec3(1.25,1.2,1.1)*mix(vec3(1.),glow,.35)*(1.-.10*cr*night), ph); }
    if(star>.01){ vec3 q = d*70.; vec3 id = floor(q); float r = h1(id); vec3 f = fract(q)-.5; vec3 o = vec3(h1(id+7.),h1(id+13.),h1(id+29.))*.5-.25;
      float tw = .6+.4*sin(time*(1.+r*3.)+r*40.); float st = smoothstep(.13*r+.02,.0,length(f-o))*step(.80,r)*tw; c += vec3(1.,.95,.85)*st*star*smoothstep(.02,.3,d.y+.1); }
    gl_FragColor = vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

scene.fog = new THREE.Fog(pal.fog, 34, 190); scene.fog.color = pal.fog;
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); hemi.color = pal.hs; hemi.groundColor = pal.hg; scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.color = pal.sun; scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -8.5, right: 9, top: 9, bottom: -9, near: 1, far: 60 });
sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 5;
const fill = new THREE.DirectionalLight(0xffffff, .5); fill.color = pal.fill; fill.position.set(8, 3, 7); scene.add(fill);

const pmrem = new THREE.PMREMGenerator(renderer);
function makeEnv(p) { // つやの中に映る「やわらかい窓」と空と草原
  const W = (c) => c.clone().lerp(hex(0xffffff), p.envW ?? 0); // 夕方は 照り返しを 白に寄せて、クリームの白を のこす
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(20, 32, 24);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: W(p.top) }, b: { value: W(p.mid) }, c: { value: W(p.hor) }, g: { value: W(p.hg) } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; uniform vec3 a,b,c,g; void main(){ float y=normalize(d).y; vec3 k=mix(c*1.15,b*1.1,smoothstep(0.,.35,y)); k=mix(k,mix(a,b,.35)*1.05,smoothstep(.3,.95,y)); k=mix(g*.75,k,smoothstep(-.12,.03,y)); gl_FragColor=vec4(k,1.); }' });
  s.add(new THREE.Mesh(g, m));
  const panel = (x, y, z, w, h, c, i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: hex(c).multiplyScalar(i), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); };
  const n = p.night > .5;
  panel(-7, 9, 8, 6.5, 5, n ? 0xcfd8ff : 0xffffff, n ? 5 : 9); panel(9, 4, 6, 2.2, 7, n ? 0xffc9ec : 0xfff0e2, 3.2); panel(0, 13, -4, 9, 4, 0xffffff, n ? 2 : 4);
  const t = pmrem.fromScene(s, .025, .1, 60).texture; g.dispose(); m.dispose(); return t;
}
const envs = PAL.map(makeEnv);
scene.environment = envs[0];

function applyPal() {
  hemi.intensity = pal.hemiI; sun.intensity = pal.sunI; fill.intensity = pal.fillI; skyMat.uniforms.star.value = pal.star; U.night.value = pal.night; scene.environmentIntensity = pal.env;
  sun.position.copy(pal.sunDir).multiplyScalar(26).add(sun.target.position);
}

// ───────────────────────── 5. 模様の素材（すべて canvas で描く） ─────────────────────────
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function canvasTex(c, srgb = true, rep = false) { const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
const furTex = canvasTex(cv(256, 256, (g, w, h) => { // ふわふわの毛並み（つなぎ目なし）
  const R = rng(11); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < 5200; i++) { const x = R() * w, y = R() * h, a = R() * TAU, l = 4 + R() * 9, v = R() < .5 ? 40 + R() * 60 : 160 + R() * 95; g.strokeStyle = `rgba(${v},${v},${v},.34)`; g.lineWidth = .7 + R() * 1.1;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const X = x + ox, Y = y + oy; if (X < -14 || Y < -14 || X > w + 14 || Y > h + 14) continue; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * l * .5 + 1.5, Y + Math.sin(a) * l * .5, X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); } }
}), false, true);

const PLUSH_V = ['varying vec3 vOP; varying vec3 vON;\n#include <common>', '#include <begin_vertex>\n vOP = position; vON = normal;'];
const TRI = `vec3 tw = pow(abs(normalize(vON)),vec3(4.)); tw /= (tw.x+tw.y+tw.z); vec3 tp = vOP*FS;
  float fur = texture2D(tFur,tp.yz).r*tw.x + texture2D(tFur,tp.zx+.37).r*tw.y + texture2D(tFur,tp.xy+.71).r*tw.z;`;
function plushMat(o = {}) { // ぬいぐるみの布：毛のむら＋へりの柔らかい光
  const { scale = 2.7, bump = .02, rim = .62, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .55, ...rest });
  m.onBeforeCompile = (s) => {
    s.uniforms.tFur = { value: furTex }; s.uniforms.uRim = { value: rim }; s.uniforms.uBump = { value: bump }; s.uniforms.uFS = { value: scale };
    s.vertexShader = s.vertexShader.replace('#include <common>', PLUSH_V[0]).replace('#include <begin_vertex>', PLUSH_V[1]);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', 'varying vec3 vOP; varying vec3 vON; uniform sampler2D tFur; uniform float uRim,uBump,uFS; float gFur;\n#include <common>')
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${TRI.replace('FS', 'uFS')} gFur = fur; diffuseColor.rgb *= mix(.84,1.13,smoothstep(.2,.8,fur));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float hx = dFdx(gFur), hy = dFdy(gFur); vec3 r1 = cross(py,normal), r2 = cross(normal,px); float dt = dot(px,r1);
          vec3 gr = sign(dt)*(hx*r1+hy*r2); normal = normalize(abs(dt)*normal - uBump*gr); }`)
      .replace('#include <opaque_fragment>', `{ float fr = pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.6); outgoingLight += fr*uRim*(diffuseColor.rgb*.75+.25)*(.45+.75*gFur)*(reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.05)))*1.1; }\n#include <opaque_fragment>`);
  };
  return m;
}
const matPlush = plushMat();
const matGloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16, metalness: 0, envMapIntensity: 1.3 });
const matPaint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .46, metalness: 0, envMapIntensity: .9 }); // ぬった木
const matGold = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .26, metalness: .75, envMapIntensity: 1.5 });

// ───────────────────────── 6. 形を受けとる ─────────────────────────
// 形の計算は重いので、data/shapes.json の指示書をもとに 裏のスレッドが先に すませておく（index.html の shapesReady）。
// 指示書に無い形や、裏のスレッドが使えないときは ここで計算するので、形を書きかえても そのまま動く。
let shapes = new Map(); const shapeLog = params.has('shapes') ? [] : null;
const shapeKey = (a) => { const s = JSON.stringify(a, (k, v) => typeof v === 'number' ? Math.round(v * 1e3) / 1e3 : v); let h = 0x811c9dc5, g = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h = Math.imul(h ^ c, 0x01000193); g = Math.imul(g, 33) ^ c; } return (h >>> 0).toString(36) + (g >>> 0).toString(36) + s.length; };
function bakeSDF(prims, paints = [], cell = .036, o = {}) {
  const args = [prims, paints, cell, o], key = shapes.size || shapeLog ? shapeKey(args) : ''; let r = shapes.get(key); if (shapeLog) shapeLog.push({ key, args });
  if (r) { if (--r.n > 0) r = { pos: r.pos.slice(), nor: r.nor.slice(), col: r.col.slice(), idx: r.idx.slice() }; else shapes.delete(key); } else r = bakeArrays(prims, paints, cell, o);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(r.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(r.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(r.col, 3)); g.setIndex(new THREE.BufferAttribute(r.idx, 1)); g.userData.F = sdfField(prims); return g;
}
function shapeJobs() { // ?shapes を付けて開き、__game.shapes() の結果を data/shapes.json に保存する
  const m = new Map(); for (const { key, args } of shapeLog) { if (m.has(key)) { m.get(key).n++; continue; } const P = sdfField(args[0]).P, b = [0, 1, 2].map((i) => Math.max(...P.map((p) => p.b[i + 3])) - Math.min(...P.map((p) => p.b[i]))); m.set(key, { key, n: 1, w: Math.round(b[0] * b[1] * b[2] / args[2] ** 3 * P.length), args }); }
  return JSON.stringify([...m.values()].sort((a, b) => b.w - a.w), (k, v) => typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v);
}
// 表面の点：正面(+z)から押し当てた所
function onSurf(F, x, y, z1 = 1.6) { let a = z1; while (a > -1.6 && F(x, y, a) > 0) a -= .02; let b = a + .02; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (F(x, y, m) > 0) b = m; else a = m; } const e = .01, n = V3(F(x + e, y, a) - F(x - e, y, a), F(x, y + e, a) - F(x, y - e, a), F(x, y, a + e) - F(x, y, a - e)).normalize(); return { p: V3(x, y, a), n }; }
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(), _z = V3(0, 0, 1);
function tinted(g, c, m) { // 1色の部品（あとで1つにまとめる）
  g = g.clone(); g.deleteAttribute('uv'); const C = c.isColor ? c : hex(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (m) g.applyMatrix4(m); return g;
}
const TRS = (p, r = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V3(...(Array.isArray(s) ? s : [s, s, s])));
function merge(list) { const l = list.map((g) => { if (!g.index) { const n = g.attributes.position.count, a = new Array(n); for (let i = 0; i < n; i++) a[i] = i; g = g.clone(); g.setIndex(a); } for (const k in g.attributes) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; }); return THREE.mergeGeometries(l, false); }
function mesh(g, m, shadow = true) { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; }
