/* ============================================================
   2. 空気（空・太陽・雲・雲海・もや）
   夜明け前 → 高い空 → 朝日 → 昼 → 夕 → 夜 と、色をまとめて切りかえる
   ============================================================ */
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.setClearColor(0xffffff, 0);
const cv = renderer.domElement; cv.id = 'game'; document.body.prepend(cv);
// iPad が裏でメモリを回収して絵が消えたときは、遊びを最初から描き直す（真っ黒のまま止めない）
let lost = false; const revive = () => { if (lost && !document.hidden) location.reload(); };
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; setTimeout(revive, 1200); });
cv.addEventListener('webglcontextrestored', revive); document.addEventListener('visibilitychange', revive);
const cam = new T.PerspectiveCamera(30, 1.4, .5, 1500);
{ // 反射の素：やわらかい空と、天窓のハイライト
  const es = new T.Scene(), k = new T.Mesh(new T.SphereGeometry(50, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ float y=normalize(d).y; vec3 c = y>0. ? mix(vec3(1.,.93,.92),vec3(.62,.74,1.),smoothstep(0.,.7,y)) : mix(vec3(.86,.82,.88),vec3(.5,.55,.62),smoothstep(0.,-.6,y)); gl_FragColor=vec4(c,1.); }' })); es.add(k);
  const pm = new T.MeshBasicMaterial({ color: new T.Color(5, 4.8, 4.4), side: T.DoubleSide }), pl = (x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), pm); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }; pl(12, 26, 14, 16, 7); pl(-18, 20, 10, 8, 8); pl(4, 14, -28, 22, 4);
  const pg = new T.PMREMGenerator(renderer); scene.environment = pg.fromScene(es, .03).texture; pg.dispose();
}

/* ---- 空気の色の表 ---- */
const AIR = {
  dawn: { top: 0x5a7bd2, mid: 0xaea9ec, low: 0xffcdb8, glow: 0xffa078, sunC: 0xffd6d8, hemS: 0xb9c6ff, hemG: 0x9c9cb8, fog: 0xd3bfe2, cl: 0xffeef4, cs: 0xc3c2f2, cd: 0x8f93d6, sunI: 1.75, hemI: 1.55, fill: .25, env: .75, star: .5, disc: 0, ray: 0, gk: .34, el: -.12, fn: 60, ff: 430, dir: [-6, 8, 7], thru: .1 },
  high: { top: 0x3d55b4, mid: 0x8f8ce4, low: 0xffb9b4, glow: 0xff9a80, sunC: 0xffe0e4, hemS: 0xc2caff, hemG: 0xa69fd0, fog: 0xb5a6e0, cl: 0xffeaf6, cs: 0xb7b4f2, cd: 0x7f80d2, sunI: 2.0, hemI: 1.65, fill: .3, env: .75, star: 1, disc: 0, ray: 0, gk: .3, el: -.12, fn: 70, ff: 480, dir: [-6, 8, 7], thru: .1 },
  hush: { top: 0x32489e, mid: 0x7f79d2, low: 0xf7a6ab, glow: 0xff8f70, sunC: 0xe6d4ff, hemS: 0xbcc2ff, hemG: 0x9a90cc, fog: 0xeaa2b6, cl: 0xdcc9f6, cs: 0xaaa6ea, cd: 0x7d7cd2, sunI: 1.1, hemI: 2, fill: .4, env: .7, star: 1, disc: 1, ray: 0, gk: .55, el: -.075, fn: 70, ff: 470, dir: [-3, 5, 4], thru: .1 },
  blush: { top: 0x7086e6, mid: 0xf7b2d6, low: 0xffa08e, glow: 0xff9a5a, sunC: 0xffc4b4, hemS: 0xe6ccf4, hemG: 0xc8a4c8, fog: 0xffa79a, cl: 0xffdcd8, cs: 0xd9a9e2, cd: 0x8a78d0, sunI: 1.9, hemI: 1.8, fill: .7, env: .7, star: .4, disc: 1, ray: .35, gk: .5, el: .0, fn: 70, ff: 470, dir: [-3.2, 3.2, -3], thru: .6 },
  rise: { top: 0x6ea6fb, mid: 0xffc4cc, low: 0xffa676, glow: 0xffb648, sunC: 0xffc878, hemS: 0xffe6cc, hemG: 0xe0b0b8, fog: 0xffb27c, cl: 0xffe6c4, cs: 0xf2a2b8, cd: 0x9180dc, sunI: 2.8, hemI: 1.6, fill: .95, env: .7, star: 0, disc: 1, ray: 1, gk: .32, el: .105, fn: 70, ff: 470, dir: [-3.4, 2.1, -8], thru: 1 },
  day: { top: 0x3f9fee, mid: 0x9fdcfb, low: 0xe8f7ff, glow: 0xfff0c0, sunC: 0xfff2da, hemS: 0xd8efff, hemG: 0xb7cf94, fog: 0xcfeafb, cl: 0xffffff, cs: 0xdcefff, cd: 0xa9c8f0, sunI: 2.9, hemI: 1.35, fill: .1, env: .7, star: 0, disc: 0, ray: 0, gk: .1, el: .9, fn: 80, ff: 480, dir: [-6, 10, 6], thru: .2 },
  eve: { top: 0x6a7fdc, mid: 0xffb596, low: 0xffd694, glow: 0xff9a50, sunC: 0xffb080, hemS: 0xffd8d0, hemG: 0xb59a9a, fog: 0xffc9a4, cl: 0xffdcb8, cs: 0xffb0a8, cd: 0xa080cc, sunI: 2.5, hemI: 1.6, fill: .5, env: .7, star: 0, disc: 1, ray: .32, gk: .42, el: .06, fn: 60, ff: 430, dir: [7, 3.4, 4], thru: .6 },
  night: { top: 0x24378a, mid: 0x5662bd, low: 0x9c8fd4, glow: 0xb09ae8, sunC: 0xc8d2ff, hemS: 0x9aa8f4, hemG: 0x6a70b4, fog: 0x8f8ad0, cl: 0xc6cbf8, cs: 0x8d92dc, cd: 0x5a60b4, sunI: .85, hemI: 1.32, fill: .3, env: .55, star: 1, disc: 0, ray: 0, gk: .1, el: -.3, fn: 60, ff: 420, dir: [4, 9, 5], thru: .1 },
};
for (const a of Object.values(AIR)) for (const k in a) if (typeof a[k] === 'number' && a[k] > 5e3) a[k] = hex(a[k]);
const Air = {}; for (const k in AIR.dawn) Air[k] = AIR.dawn[k].isColor ? hex(0) : k === 'dir' ? V() : AIR.dawn[k];
const sun = new T.DirectionalLight(0xffffff, 2), hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1), fill = new T.DirectionalLight(0xfff0f4, .3); scene.add(sun, sun.target, hemi, fill, fill.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; sun.shadow.radius = 3.5; scene.fog = new T.Fog(0xffffff, 60, 400);
const SUNAZ = V(-.36, 0, -1).normalize(), discDir = V();
const UA = { aSun: { value: V(0, 1, 0) }, aSunC: { value: hex(0xffffff) }, aLit: { value: hex(0xffffff) }, aSky: { value: hex(0xffffff) }, aShade: { value: hex(0xffffff) }, aFog: { value: hex(0xffffff) }, aGlow: { value: hex(0xffffff) }, aDisc: { value: discDir }, aFogR: { value: new T.Vector2(60, 400) }, aBack: { value: 0 }, uTime: U.uTime };
let airH = 0; // 高くのぼるほど空気が澄んで、遠くまで見える
function air(a, b, t) {
  const A = AIR[a], B = AIR[b]; for (const k in A) { if (k === 'dir') Air.dir.set(...A.dir).normalize().lerp(pA.set(...B.dir).normalize(), t).normalize(); else if (A[k].isColor) Air[k].copy(A[k]).lerp(B[k], t); else Air[k] = mix(A[k], B[k], t); }
  sun.color.copy(Air.sunC); sun.intensity = Air.sunI; hemi.color.copy(Air.hemS); hemi.groundColor.copy(Air.hemG); hemi.intensity = Air.hemI; fill.intensity = Air.fill; scene.environmentIntensity = Air.env; scene.fog.color.copy(Air.fog); scene.fog.near = Air.fn + airH * .95; scene.fog.far = Air.ff + airH * 2.6;
  discDir.set(SUNAZ.x, Air.el, SUNAZ.z).normalize(); const s = sky.material.uniforms; s.a.value.copy(Air.top); s.b.value.copy(Air.mid); s.c.value.copy(Air.low); s.g.value.copy(Air.glow); s.st.value = Air.star; s.di.value = Air.disc; s.ra.value = Air.ray; s.gk.value = Air.gk;
  UA.aSun.value.copy(Air.dir); UA.aSunC.value.copy(Air.sunC); UA.aLit.value.copy(Air.cl); UA.aSky.value.copy(Air.cs); UA.aShade.value.copy(Air.cd); UA.aFog.value.copy(Air.fog); UA.aGlow.value.copy(Air.glow); UA.aFogR.value.set(Air.fn, Air.ff); UA.aBack.value = Air.thru;
}
let sunSize = 0;
function aimSun(c, size) { // 影の範囲を注目点に合わせる
  if (abs(sunSize - size) > .5) { sunSize = size; const s = sun.shadow.camera; s.left = s.bottom = -size; s.right = s.top = size; s.near = 1; s.far = size * 5 + 40; s.updateProjectionMatrix(); }
  sun.target.position.copy(c); sun.position.copy(c).addScaledVector(Air.dir, size * 2.2 + 18); fill.position.set(c.x + 4, c.y + 5, c.z + 14); fill.target.position.copy(c);
}

/* ---- 空 ---- */
const sky = new T.Mesh(new T.SphereGeometry(1200, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: hex(0) }, b: { value: hex(0) }, c: { value: hex(0) }, g: { value: hex(0) }, sd: { value: discDir }, st: { value: 0 }, di: { value: 0 }, ra: { value: 0 }, gk: { value: 0 }, uTime: U.uTime },
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w*.99999; }',
  fragmentShader: `varying vec3 d; uniform vec3 a,b,c,g,sd; uniform float st,di,ra,gk,uTime;
  float h(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
  float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+vec2(1,1),1.)),f.x),f.y); }
  void main(){ vec3 n = normalize(d); float y = n.y;
    vec3 col = mix(c, b, smoothstep(-.03,.15,y)); col = mix(col, a, smoothstep(.11,.42,y));
    // うすい すじ雲
    float az = atan(n.x,-n.z); vec2 q = vec2(az*3.2+uTime*.004, y*26.); float w = n2(q)*.6+n2(q*vec2(2.3,1.7)+7.)*.4; float band = smoothstep(.52,.82,w)*smoothstep(.02,.1,y)*(1.-smoothstep(.26,.44,y));
    col = mix(col, mix(c,vec3(1.),.45), band*.42);
    // 朝日のほうの空が、あたたかく明るい
    float sdA = max(dot(normalize(n.xz), normalize(sd.xz)), 0.); col = mix(col, mix(g,vec3(1.,.9,.7),.25), clamp(pow(sdA,5.)*exp(-abs(y-.02)*7.)*gk*1.7,0.,.85));
    // 星
    if(st>.01 && y>.03){ vec3 p=n*70., i=floor(p), f=fract(p)-.5; float r=h(i); vec3 o=(vec3(h(i+3.1),h(i+7.7),h(i+1.3))-.5)*.5; float m=step(.87,r)*smoothstep(.10+.14*fract(r*91.7),.02,length(f-o)); col += vec3(1.,.97,.88)*m*st*1.25*(.7+.3*sin(uTime*(1.+r*2.)+r*90.))*smoothstep(.04,.20,y); }
    // 太陽と光のすじ
    float cs = dot(n,sd), an = acos(clamp(cs,-1.,1.)); vec3 e1 = normalize(cross(vec3(0,1,0),sd)), e2 = cross(sd,e1); float ang = atan(dot(n,e2),dot(n,e1));
    float ry = (.5+.5*sin(ang*7.+uTime*.10))*(.5+.5*sin(ang*11.-uTime*.13+1.)) + .5*(.5+.5*sin(ang*17.+uTime*.07));
    vec3 gw = mix(g,vec3(1.,.95,.82),.45); col = mix(col, gw, clamp(smoothstep(.25,1.15,ry)*exp(-an*2.6)*ra*.62,0.,.8));
    col = mix(col, gw, di*clamp(exp(-an*7.)*.42 + exp(-max(an-.05,0.)*34.)*.5,0.,.95));
    col = mix(col, mix(vec3(1.32,1.0,.50),vec3(1.4,1.3,1.02),smoothstep(.054,.030,an)), di*smoothstep(.0545,.0520,an));
    gl_FragColor = vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
// 太陽がまぶしくにじむ光（いちばん手前に足す）
const flare = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, g: { value: hex(0xffd080) } }, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform float k; uniform vec3 g; void main(){ float r=length(q); float a=pow(max(0.,1.-r),2.6); gl_FragColor=vec4(g*a*k,1.);\n#include <colorspace_fragment>\n}' })); flare.renderOrder = 900; flare.frustumCulled = false; flare.scale.setScalar(330); scene.add(flare);

/* ---- 雲の材質：上は光をうけ、下は青むらさき。うしろから陽がさすと、ふちが光る ---- */
const CLOUD_FN = `
  uniform vec3 aSun,aSunC,aLit,aSky,aShade,aFog,aGlow,aDisc; uniform vec2 aFogR; uniform float aBack,uTime;
  vec3 cloudLight(vec3 n, vec3 v, float ao, vec3 tint){
    float wrap = clamp((dot(n,aSun)+.5)/1.5, 0., 1.); wrap = wrap*wrap*(3.-2.*wrap);
    float up = n.y*.5+.5; vec3 amb = mix(aShade, aSky, smoothstep(0.,.95,up*.75+ao*.25));
    vec3 c = mix(amb, aLit, wrap*(.55+.45*ao));
    c = mix(c*mix(vec3(1.),tint,.92), c*tint, .5);
    float nv = 1.-clamp(dot(n,v),0.,1.); float bk = pow(clamp(dot(-v,aSun),0.,1.),2.);
    c += (aGlow*.55+aSunC*.2)*pow(nv,2.2)*(bk*1.4+.12)*aBack; c += aLit*pow(nv,3.)*.10;
    return c; }
  vec3 cloudFog(vec3 c, vec3 wp, vec3 v, float dist){ float f = smoothstep(aFogR.x, aFogR.y, dist); vec3 h = normalize(-v); float s = pow(max(dot(normalize(h.xz),normalize(aDisc.xz)),0.),6.); return mix(c, aFog + aGlow*s*.35*aBack, f); }`;
function cloudMat(o = {}) {
  return new T.ShaderMaterial({ transparent: !!o.alpha, uniforms: { ...UA, tint: { value: hex(o.tint ?? 0xffffff) }, op: { value: 1 }, warm: { value: 0 }, lift: { value: 0 } },
    vertexShader: `attribute float ao; varying vec3 vN,vW; varying float vA; varying vec3 vT; uniform vec3 tint; uniform float uTime;
      void main(){ vec3 p = position; vec4 w = vec4(p,1.); vec3 n = normal; vT = tint;
      #ifdef USE_INSTANCING
        w = instanceMatrix*w; n = mat3(instanceMatrix)*n;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vT *= instanceColor;
      #endif
      w = modelMatrix*w; vN = normalize(mat3(modelMatrix)*n); w.xyz += vN*sin(uTime*.9+w.x*.7+w.y*1.1)*.025; vW = w.xyz; vA = ao; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vN,vW,vT; varying float vA; uniform float op,warm,lift; ${CLOUD_FN}
      void main(){ vec3 vv = cameraPosition-vW; float dist = length(vv); vec3 v = vv/dist; vec3 c = cloudLight(normalize(vN), v, vA, vT); c += vT*vec3(1.,.62,.3)*warm*.5; { vec3 nn = normalize(vN); float l2 = smoothstep(-.7,.9,nn.y*.75+nn.z*.35+(vA-.6)*.6); vec3 br = mix(mix(vT,vec3(.62,.60,.98),.26)*.93, mix(vT,vec3(1.),.70)*1.22, l2); c = mix(c, br, lift); } c = cloudFog(c, vW, v, dist); gl_FragColor = vec4(c, op);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
}
// もこもこの雲のかたち（いくつもの玉をなめらかに溶かし合わせる）
function cloudGeo(seed, w = 1.5, h = .8, d = .7, cell = .13, lumps = 9, sk = .16) {
  const R = rng(seed), S = [[0, 0, 0, h * .86]];
  for (let i = 0; i < lumps; i++) { const u = (i + .5) / lumps * 2 - 1, e = sqrt(1 - u * u * .82), r = h * (.34 + .3 * R()) * (.55 + e * .55); S.push([u * w * .92, -h * .22 + R() * h * .75 * e, (R() - .5) * d * 1.2, r]); }
  for (let i = 0; i < lumps * 2; i++) { const a = R() * TAU, b = R() * 1.3, q = S[1 + floor(R() * lumps)]; S.push([q[0] + cos(a) * cos(b) * q[3] * .8, q[1] + sin(b) * q[3] * .8, q[2] + sin(a) * cos(b) * q[3] * .8, q[3] * (.42 + R() * .22)]); }
  for (let i = 0; i < 4; i++) S.push([(R() - .5) * w, h * (.3 + R() * .42), (R() - .3) * d * .8, h * (.3 + R() * .22)]);
  const smin = (a, b, k) => { const q = max(k - abs(a - b), 0) / k; return min(a, b) - q * q * k * .25; };
  const n3 = (x, y, z) => (noise2(x + z * .7, y + z * .43) + noise2(y - x * .3 + 9, z + x * .5 + 4)) * .5;
  const f = (x, y, z) => { let q = 9; for (const s of S) { const a = hypot(x - s[0], y - s[1], z - s[2]) - s[3]; q = smin(q, a, h * sk); } q = max(q, -(y + h * .62)) + max(0, -(y + h * .3)) * .5; return q - (n3(x * 4.2 / h, y * 4.2 / h, z * 4.2 / h) - .5) * h * .09; };
  const b = [w * 1.75, h * 1.7, d * 1.9 + h * .5], { P, I } = surfNet(f, [-b[0], -h * 1.1, -b[2]], [b[0], b[1], b[2]], cell), N = [], A = [], e = cell * .6;
  for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; let a = f(x + e, y, z) - f(x - e, y, z), b2 = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); const l = hypot(a, b2, c) || 1; a /= l; b2 /= l; c /= l; N.push(a, b2, c); const r = h * .42; A.push(clamp(f(x + a * r, y + b2 * r, z + c * r) / r * .85 + .1)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('ao', new T.Float32BufferAttribute(A, 1)); g.setIndex(I); return g;
}

/* ---- 高さがわかる、遠くの雲（世界に止まっていて、のぼると下へ流れる） ---- */
const SEA_Y = 122;
// 絵の雲：粒の濃さを立体で計算し、6方向から光を当てた絵を焼いてある（img/cloud_a, cloud_b）。
// A = 右・左・上からの光 / B = うしろ・まえからの光・濃さ。いまの太陽の向きで混ぜるので、時間につれて陰が動く
const cloudArt = { ok: false, k: 0, done: null }, cloudTex = [0, 1].map(() => { const t = new T.Texture(); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 2; return t; });
cloudArt.done = Promise.all(['a', 'b'].map((n, i) => new Promise((ok, ng) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { cloudTex[i].image = im; cloudTex[i].needsUpdate = true; ok(); }; im.onerror = ng; im.src = `img/cloud_${n}.webp`; }))).then(() => { cloudArt.ok = true; });
const artMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...UA, tA: { value: cloudTex[0] }, tB: { value: cloudTex[1] }, op: { value: 0 } },
  vertexShader: `attribute vec4 iv; varying vec2 vU; const vec4 BB[6] = vec4[6](vec4(0.079,0.911,0.051,0.745),vec4(0.113,0.865,0.051,0.815),vec4(0.109,0.863,0.051,0.897),vec4(0.150,0.852,0.051,0.971),vec4(0.055,0.932,0.051,0.789),vec4(0.089,0.882,0.064,0.519)); varying vec3 vW,vL; varying float vO,vB; uniform vec3 aSun; uniform float uTime;
    void main(){ vec4 c = modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.); float sx = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);
      vec3 R = vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), U = normalize(mix(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),vec3(0.,1.,0.),.6)), F = normalize(cross(R,U));
      float br = 1.+.012*sin(uTime*.5+iv.z*40.); vec4 bb = BB[int(iv.x+.5)]; if(iv.w<0.) bb.z = max(bb.z,.2); vec2 u = mix(bb.xz,bb.yw,uv); if(iv.y>.5) u.x = 1.-u.x; /* 絵のある所だけを塗る */ vec3 w = c.xyz + R*(u.x-.5)*sx*br + U*(u.y-.5)*sy*br; vW = w; if(iv.y>.5) u.x = 1.-u.x; vB = u.y;
      vU = (vec2(mod(iv.x,2.), 2.-floor(iv.x*.5+.01)) + mix(vec2(.004),vec2(.996),u))/vec2(2.,3.); vL = vec3(dot(aSun,R)*(iv.y>.5?-1.:1.), dot(aSun,U), dot(aSun,F)); vO = iv.w; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,
  fragmentShader: `uniform sampler2D tA,tB; uniform float op; varying vec2 vU; varying vec3 vW,vL; varying float vO,vB; ${CLOUD_FN}
    void main(){ vec3 b = texture2D(tB,vU).rgb; float al = b.b; if(al<.05) discard; vec3 a = texture2D(tA,vU).rgb; vec3 l = normalize(vL), q = l*l;
      float lit = (l.x>0.?a.r:a.g)*q.x + (l.y>0.?a.b:(1.-a.b)*.6)*q.y + (l.z>0.?b.g:b.r)*q.z; float sk = a.b*.72+b.g*.28;
      vec3 vv = cameraPosition-vW; float dist = length(vv); vec3 v = vv/dist; vec3 c = mix(aShade, aSky, smoothstep(.10,.80,sk)); c = mix(c, aLit*1.04, smoothstep(.16,.86,lit));
      float bk = pow(clamp(dot(-v,aSun),0.,1.),2.); c += (aGlow*.5+aSunC*.25)*pow(b.r,1.6)*(bk*.95+.06)*aBack; c = cloudFog(c, vW, v, dist);
      float o = vO<0. ? -vO*smoothstep(.20,.50,vB) : vO; gl_FragColor = vec4(c, smoothstep(.05,.96,al)*op*o*smoothstep(5.,16.,dist));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
class ArtClouds { // L: [x, y, z, 幅, 絵の番号, 左右反転, 濃さ（マイナスなら下をぼかす）]
  constructor(n) { const g = new T.PlaneGeometry(1, 1); this.iv = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.iv.setUsage(T.DynamicDrawUsage); g.setAttribute('iv', this.iv); this.im = new T.InstancedMesh(g, artMat, n); this.im.instanceMatrix.setUsage(T.DynamicDrawUsage); this.im.frustumCulled = false; this.im.renderOrder = -5; this.im.count = 0; this.ord = []; }
  put(i, x, y, z, w, k, f, o, tall = 1) { mTmp.makeScale(w, w * .5 * tall, 1); mTmp.setPosition(x, y, z); this.im.setMatrixAt(i, mTmp); this.iv.setXYZW(i, k, f, (i * .37) % 1, o); }
  end(n) { this.im.count = n; this.im.instanceMatrix.needsUpdate = true; this.iv.needsUpdate = true; }
}
const farClouds = new T.Group(); scene.add(farClouds);
const farArt = (() => { const R = rng(77), L = []; for (let i = 0; i < 31; i++) { const nr = i < 7, y = nr ? 40 + (i + R()) / 7 * 76 : 26 + (i - 7 + R()) / 24 * 98, far = nr ? 66 + R() * 60 : 140 + R() * 190, sd = i % 2 ? 1 : -1, x = nr ? sd * (22 + R() * 26 + far * .1) : (R() - .5) * (far * 1.35 + 40); L.push([x, y, -far, (nr ? 20 + R() * 12 : 26 + R() * 34 + far * .07), [0, 1, 4, 3, 2, 5][floor(R() * 6)], R() < .5 ? 1 : 0, nr ? .96 : 1]); } L.sort((a, b) => a[2] - b[2]); const A = new ArtClouds(L.length); L.forEach((q, i) => A.put(i, ...q)); A.end(L.length); farClouds.add(A.im); return A; })();
// 絵が届かないとき（index.html だけで開いたときなど）は、立体の雲で代わりをする
function farMesh() { const R = rng(77), mat = cloudMat(); farClouds.remove(farArt.im); [0, 1, 2].forEach((k) => { const geo = cloudGeo(200 + k * 7, 2.4, 1.05, 1.1, .16, 11), L = []; for (let i = 0; i < 11; i++) { const y = 20 + (i + R()) / 11 * 96, far = 135 + R() * 165, x = (R() - .5) * (far * 1.3 + 30); L.push([x, y, -far, 5 + R() * 5 + far * .012]); } const im = new T.InstancedMesh(geo, mat, L.length); L.forEach((q, i) => { mTmp.compose(V(q[0], q[1], q[2]), qTmp.setFromEuler(eTmp.set(0, R() * 6, 0)), V(q[3], q[3] * .85, q[3])); im.setMatrixAt(i, mTmp); }); im.frustumCulled = false; farClouds.add(im); }); }

/* ---- 雲海：くり返せる「もこもこ」の高さの絵を焼いて、2重3重に重ねる ---- */
let seaH = null; const seaTex = (() => {
  const N = 256, H = new Float32Array(N * N), R = rng(5), D = []; const add = (n, r0, r1, z) => { for (let i = 0; i < n; i++) D.push([R(), R(), r0 + R() * (r1 - r0), z * (.6 + R() * .5)]); }; add(40, .1, .16, 1); add(150, .045, .075, .7); add(330, .02, .034, .5);
  for (const [cx, cy, r, z] of D) { const x0 = floor((cx - r) * N), x1 = ceil((cx + r) * N), y0 = floor((cy - r) * N), y1 = ceil((cy + r) * N), base = r < .08 ? H[((floor(cy * N) + N) % N) * N + (floor(cx * N) + N) % N] * .82 : 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x / N - cx, dy = y / N - cy, q = 1 - (dx * dx + dy * dy) / (r * r); if (q <= 0) continue; const i = ((y + N) % N) * N + (x + N) % N, v = base + sqrt(q) * z * (r < .08 ? r * 5.5 : r * 5.2); if (v > H[i]) H[i] = v; } }
  let A = H; for (let p = 0; p < 3; p++) { const B = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += A[((y + j + N) % N) * N + (x + i + N) % N] * (i && j ? 1 : i || j ? 2 : 4); B[y * N + x] = s / 16; } A = B; }
  let mx = 0; for (const v of A) mx = max(mx, v); let W = A; for (let p = 0; p < 5; p++) { const B = new Float32Array(N * N), s = 2 << (p > 2 ? 1 : 0); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) B[y * N + x] = (W[y * N + x] + W[((y + s) % N) * N + x] + W[((y - s + N) % N) * N + x] + W[y * N + (x + s) % N] + W[y * N + (x - s + N) % N]) / 5; W = B; }
  const px = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, v = A[i] / mx, gx = (A[y * N + (x + 1) % N] - A[y * N + (x - 1 + N) % N]) / mx * N / 2, gy = (A[((y + 1) % N) * N + x] - A[((y - 1 + N) % N) * N + x]) / mx * N / 2; px[i * 4] = v * 255; px[i * 4 + 1] = clamp(gx / 24 + .5) * 255; px[i * 4 + 2] = clamp(gy / 24 + .5) * 255; px[i * 4 + 3] = clamp(.55 + (A[i] - W[i]) / mx * 3.4) * 255; }
  seaH = (x, z) => { const u = x * N, v = z * N, i = floor(u), j = floor(v), a = (q) => ((q % N) + N) % N, f = u - i, g = v - j, h = (p, q) => A[a(q) * N + a(p)] / mx; return mix(mix(h(i, j), h(i + 1, j), f), mix(h(i, j + 1), h(i + 1, j + 1), f), g); };
  const t = new T.DataTexture(px, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
// amp：雲の絵を並べて雲海にするときは、下の面をなだらかにする
const seaAmp = { value: 1 };
const sea = (() => {
  const nx = 170, nz = 190, P = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, w = j / nz, z = 40 - pow(w, 2.1) * 760, x = sign(u) * pow(abs(u), 1.35) * (46 + w * w * 640); P.push(x, 0, z); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...UA, amp: seaAmp, tx: { value: seaTex }, off: { value: new T.Vector2() } },
    vertexShader: `uniform sampler2D tx; uniform vec2 off; uniform float amp; varying vec3 vW; varying vec2 vP; varying float vD;
      void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xz+off; float a = textureLod(tx,vP/118.,0.).r, b = textureLod(tx,vP/37.+.3,0.).r; float d = length(w.xz-cameraPosition.xz); vD = smoothstep(500.,120.,d); w.y += (a*13. + b*3.4*(.4+a))*mix(.75,1.,vD)*amp - d*d*.00006; vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D tx; uniform float amp; varying vec3 vW; varying vec2 vP; varying float vD; ${CLOUD_FN}
      void main(){ vec4 a = texture2D(tx,vP/118.), b = texture2D(tx,vP/37.+.3), c = texture2D(tx,vP/11.+.6);
        vec2 s = (a.gb-.5)*24./118.*13. + (b.gb-.5)*24./37.*3.4*(.4+a.r) + (c.gb-.5)*24./11.*.13*vD; s *= mix(.55,.9,vD)*mix(.1,1.,amp); vec3 n = normalize(vec3(-s.x,1.,-s.y)); float ao = clamp(a.a*.62+b.a*.38+(a.r-.45)*.75, 0., 1.);
        vec3 vv = cameraPosition-vW; float dist = length(vv); vec3 v = vv/dist; vec3 col = cloudLight(n, v, ao, vec3(1.)); col = mix(col, col*mix(aShade*1.15,vec3(1.),.35), (1.-ao)*.55);
        col = cloudFog(col, vW, v, dist); gl_FragColor = vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.position.y = SEA_Y; m.visible = false; scene.add(m); return m;
})();

// 雲海からぽこぽこ顔を出す、丸い雲（奥から手前へゆっくり流れて、くり返す）
const seaPuffs = (() => { const g = new T.Group(), R = rng(31), N = 220, art = new ArtClouds(N), w1 = (v) => v - floor(v); g.add(art.im); g.visible = false; scene.add(g); let sets = null;
  const SX = [150, 300, 640], SZ = [118, 190, 260], Z0 = [-100, -230, -400], L = Array.from({ length: N }, (_, i) => { const t = i < 88 ? 0 : i < 164 ? 1 : 2, wisp = R() < .12; return { t, x: R(), z: (i * .618) % 1, s: [15 + R() * 15, 30 + R() * 24, 56 + R() * 50][t] * (wisp ? 1.15 : 1), k: wisp ? 5 : [0, 1, 2, 3, 4][floor(R() * 5)], f: R() < .5 ? 1 : 0, tl: .85 + R() * .3, r: R() * 6 }; }), Q = L.map(() => ({ x: 0, y: 0, z: 0, w: 0, o: 0, q: null }));
  const surf = (x, z, ox, oz) => { const h1 = seaH((x + ox) / 118, (z + oz) / 118), h2 = seaH((x + ox) / 37 + .3, (z + oz) / 37 + .3), d2 = x * x + z * z; return SEA_Y + (h1 * 13 + h2 * 3.4 * (.4 + h1)) * mix(1, .8, sstep(120, 500, sqrt(d2))) * seaAmp.value - d2 * .00006; };
  const dips = [], dipAt = (x, z) => { let y = 0; for (const d of dips) { const r = hypot(x - d.x, (z - d.z) * .7) / d.r; if (r < 2.6) y += exp(-r * r) * d.k; } return y; }; // 触った所がへこんで、ふわんと戻る
  const mesh = () => { const mat = cloudMat(); g.remove(art.im); sets = [0, 1, 2].map((k) => { const im = new T.InstancedMesh(cloudGeo(500 + k * 11, 1.9, 1.45, 1.4, .205, 11), mat, 30); im.frustumCulled = false; g.add(im); return { im, L: Array.from({ length: 30 }, (_, i) => { const nr = i < 13; return { nr, x: R(), z: (i + R()) / (nr ? 13 : 17), s: nr ? 2.6 + R() * 3.2 : 6 + R() * 8, r: R() * 6 }; }) }; }); };
  return { g, mesh, surf, dip(x, z, r) { dips.push({ x, z, r, t: 0, k: 0 }); if (dips.length > 4) dips.shift(); }, update(ox, oz, dt = 0) { for (const d of dips) { d.t += dt; d.k = d.r * .62 * exp(-d.t * 2.1) * cos(d.t * 5.2) * sstep(0, .1, d.t); } while (dips.length && dips[0].t > 3) dips.shift();
    if (sets) { for (const { im, L } of sets) { L.forEach((q, i) => { const X = q.nr ? 190 : 560, Z = q.nr ? 125 : 300, u = w1(q.x - ox / X), v = w1(q.z - oz / Z), x = (u - .5) * X, z = v * Z - (q.nr ? 108 : 330), e = sstep(0, .1, u) * sstep(1, .9, u) * sstep(0, .14, v) * sstep(1, .88, v), clear = q.nr ? sstep(5, 17, hypot(x - .5, z * .5 - 2)) : 1, s = max(.001, q.s * e * clear); mTmp.compose(fA.set(x, surf(x, z, ox, oz) + s * .16, z), qTmp.setFromEuler(eTmp.set(0, q.r, 0)), fB.set(s, s * .86, s)); im.setMatrixAt(i, mTmp); }); im.instanceMatrix.needsUpdate = true; } return; }
    L.forEach((q, i) => { const X = SX[q.t], Z = SZ[q.t], u = w1(q.x - ox / X), v = w1(q.z - oz / Z), p = Q[i]; p.x = (u - .5) * X; p.z = v * Z + Z0[q.t]; p.o = sstep(0, .1, u) * sstep(1, .9, u) * sstep(0, .12, v) * sstep(1, .86, v) * sstep(5, 15, hypot(p.x - .5, p.z * .6 - 1)); const dp = dips.length ? dipAt(p.x, p.z) : 0; p.w = q.s * (1 + clamp(dp * .035, -.12, .2)); p.y = surf(p.x, p.z, ox, oz) + q.s * .5 * q.tl * .20 - dp; p.q = q; }); Q.sort((a, b) => a.z - b.z); let n = 0; for (const p of Q) if (p.o > .01) art.put(n++, p.x, p.y, p.z, p.w, p.q.k, p.q.f, -p.o, p.q.tl); art.end(n); } }; })();
cloudArt.done.then(() => { seaAmp.value = .42; }, () => { farMesh(); seaPuffs.mesh(); });

/* ---- もや：雲をつきぬけるとき、画面をやわらかく包む ---- */
const mist = (() => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, y: { value: 0 }, as: { value: 1.4 }, c: { value: hex(0xffffff) }, c2: { value: hex(0xffffff) } }, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 q; uniform float k,y,as; uniform vec3 c,c2; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec2 p = vec2(q.x*as,q.y+y); float f = n(p*1.3)*.55+n(p*2.7+3.)*.3+n(p*5.6+7.)*.15; float a = smoothstep(0.,1.,k*2.1-f*1.1); gl_FragColor = vec4(mix(c2,c,f*1.2), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); m.renderOrder = 950; m.frustumCulled = false; m.visible = false; scene.add(m); return { m, k: 0, set(k, dy) { this.k = k; const u = m.material.uniforms; m.visible = k > .002; u.k.value = k; u.y.value += dy; u.as.value = cam.aspect; u.c.value.copy(Air.cl); u.c2.value.copy(Air.cs); } }; })();
function skyUpdate(cx, cy, cz) { if (cloudArt.ok) { cloudArt.k = min(1, cloudArt.k + .02); artMat.uniforms.op.value = cloudArt.k; } sky.position.set(cx, cy, cz); flare.position.set(cx, cy, cz).addScaledVector(discDir, 700); flare.quaternion.copy(cam.quaternion); flare.material.uniforms.k.value = Air.disc * sstep(-.05, .06, Air.el) * (land.visible ? .05 : .11); flare.material.uniforms.g.value.copy(Air.glow); flare.visible = flare.material.uniforms.k.value > .004; }
