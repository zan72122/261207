/* ============================================================
   6. 地上：縫い目のあるパッチワークの大地と、気球の広場
   ============================================================ */
const riverX = (z) => -44 + 26 * sin(z * .017 + .5) + 9 * sin(z * .041), LAKE = [36, -118, 24, 15], RAILW = [20, -62, 21, 14]; // 湖と線路は、のぼると見える所に置く
const lakeD = (x, z) => (hypot((x - LAKE[0]) / LAKE[2], (z - LAKE[1]) / LAKE[3]) - 1) * LAKE[3], roadX = (z) => 9 * sin(z * .045) + 4 * sin(z * .11 + 1);
const railD = (x, z) => abs(hypot((x - RAILW[0]) / RAILW[2], (z - RAILW[1]) / RAILW[3]) - 1) * RAILW[3];
function landY(x, z) {
  const r = hypot(x, z), k = sstep(26, 120, r); let y = (sin(x * .021 + 1.3) * cos(z * .018 - .4) * 5.5 + sin(x * .047 + z * .031) * 2 + 1.5) * k;
  y += sstep(230, 430, r) * (16 + 26 * noise2(x * .011 + 40, z * .011 + 40)); const w = min(abs(x - riverX(z)) - 4.6, lakeD(x, z)), f = 1 - sstep(0, 13, w); y = mix(y, -.2, f); y = mix(y, .5, (1 - sstep(2, 14, railD(x, z)))); return y;
}
const LAND_C = { value: 1 };
const landMat = new T.MeshStandardMaterial({ roughness: .95, metalness: 0, envMapIntensity: .3 });
landMat.onBeforeCompile = (sh) => { sh.uniforms.uTime = U.uTime;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vWP; uniform float uTime; float gWater;
    vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q += dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h22(i).x,h22(i+vec2(1,0)).x,f.x),mix(h22(i+vec2(0,1)).x,h22(i+vec2(1,1)).x,f.x),f.y); }
    float stripe(float x, float w){ float fw = fwidth(x); return mix(smoothstep(.5-w-fw,.5-w+fw,abs(fract(x)-.5)), 2.*w, smoothstep(.35,.9,fw)); }
    float dots(vec2 p, float r){ vec2 q = fract(p)-.5; float fw = length(fwidth(p)); return mix(1.-smoothstep(r-fw,r+fw,length(q)), 3.14*r*r, smoothstep(.35,.9,fw)); }
    vec3 landCol(vec2 p){
      float n1 = vn(p*.09), n2 = vn(p*.5); vec3 mead = mix(vec3(.30,.56,.17), vec3(.50,.71,.24), n1*.75+n2*.25); float r0 = length(p);
      vec2 w = p + 5.*vec2(vn(p*.03)-.5, vn(p*.03+9.)-.5); vec2 g = w/25., ig = floor(g), fg = fract(g), mr, mg; float md = 9.;
      for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o = vec2(i,j), h = .5+(h22(ig+o)-.5)*.72; vec2 r = o+h-fg; float d = dot(r,r); if(d<md){ md=d; mr=r; mg=o; } }
      float bd = 9.; vec2 te = vec2(1,0); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o = mg+vec2(i,j), h = .5+(h22(ig+o)-.5)*.72; vec2 r = o+h-fg; if(dot(mr-r,mr-r)>1e-5){ vec2 en = normalize(r-mr); float q0 = dot(.5*(mr+r), en); if(q0<bd){ bd = q0; te = en; } } } bd *= 25.;
      vec2 id = h22(ig+mg+17.); float t = floor(id.x*8.), an = id.y*3.1416; vec2 q = mat2(cos(an),-sin(an),sin(an),cos(an))*p; vec3 c;
      if(t<1.) c = mix(vec3(.42,.68,.20),vec3(.56,.79,.28),stripe(q.x*.22,.25));
      else if(t<2.) c = mix(vec3(.93,.70,.25),vec3(1.,.83,.42),stripe(q.x*.75,.24));
      else if(t<3.){ float k = mod(floor(q.x*.42),4.); vec3 u = k<1.?vec3(.95,.26,.33):k<2.?vec3(1.,.78,.18):k<3.?vec3(1.,.48,.66):vec3(.98,.95,.90); c = mix(vec3(.30,.56,.20),u,stripe(q.x*.42,.31)); }
      else if(t<4.) c = mix(vec3(.40,.56,.30),vec3(.60,.42,.86),stripe(q.x*.5,.30));
      else if(t<5.) c = mix(vec3(.54,.77,.30),vec3(.34,.62,.25),dots(q*.27,.33));
      else if(t<6.) c = mix(vec3(.58,.41,.25),vec3(.36,.66,.24),stripe(q.x*.5,.30));
      else if(t<7.) c = mix(vec3(.47,.73,.26),vec3(1.,.66,.78),dots(q*.6,.21));
      else c = mix(vec3(.96,.85,.20),vec3(1.,.93,.42),stripe(q.x*.4,.26));
      c *= .93+.14*n2; float fb = fwidth(bd);
      // 生けがきと、クリーム色の縫い目
      float st = step(.4, fract(dot(w, vec2(-te.y,te.x))*.62)); float se = st*(1.-smoothstep(.16,.16+fb*1.4,abs(bd-1.9))); c = mix(c, vec3(1.,.97,.86), se*.85*(1.-smoothstep(.25,.9,fb)));
      c = mix(vec3(.20,.43,.17)*(.85+.3*n2), c, smoothstep(.55,.55+max(fb*1.4,.18),bd));
      float hill = smoothstep(290.,410.,r0); c = mix(c, mix(vec3(.27,.53,.24),vec3(.44,.68,.30),vn(p*.05)), hill);
      c = mix(mead, c, smoothstep(33.,37.,r0+3.*vn(p*.2)));
      // 小道・線路・川・湖
      float rx = 9.*sin(p.y*.045)+4.*sin(p.y*.11+1.); float rd = abs(p.x-rx)*.95; float rm = smoothstep(-7.,-12.,p.y)*(1.-smoothstep(262.,300.,r0)); float fr = fwidth(p.x)+fwidth(p.y); c = mix(c, vec3(.93,.80,.57)*(.94+.1*n2), rm*(1.-smoothstep(1.25,1.45+fr,rd)));
      vec2 le = (p-vec2(${f1(RAILW[0])},${f1(RAILW[1])}))/vec2(${f1(RAILW[2])},${f1(RAILW[3])}); float lr = abs(length(le)-1.)*${f1(RAILW[3])}; float la = atan(le.y,le.x); c = mix(c, vec3(.88,.79,.62), 1.-smoothstep(1.5,1.6+fr,lr)); c = mix(c, vec3(.55,.36,.24), (1.-smoothstep(1.,1.05+fr,lr))*stripe(la*24.,.2)); c = mix(c, vec3(.52,.56,.66), 1.-smoothstep(.09,.12+fr,abs(lr-.62)));
      float rv = abs(p.x-(-44.+26.*sin(p.y*.017+.5)+9.*sin(p.y*.041)))-4.6; float lk = (length((p-vec2(${f1(LAKE[0])},${f1(LAKE[1])}))/vec2(${f1(LAKE[2])},${f1(LAKE[3])}))-1.)*${f1(LAKE[3])}; float wd = min(rv,lk)+(n2-.5)*.7;
      c = mix(vec3(.97,.89,.68), c, smoothstep(.9,1.7+fr,wd)); gWater = 1.-smoothstep(-.1,.25+fr,wd); vec2 wq = p*.35+vec2(uTime*.12,-uTime*.2); float cau = smoothstep(.62,.80,vn(wq*1.7)*.6+vn(wq*3.1+4.)*.4); vec3 wc = mix(vec3(.32,.70,.90),vec3(.18,.52,.84),smoothstep(0.,-5.,wd)); c = mix(c, mix(wc,vec3(.92,.98,1.),cau*.55*(1.-smoothstep(.5,2.,fr))), gWater);
      return pow(c, vec3(2.05)); }`)
    .replace('#include <color_fragment>', 'diffuseColor.rgb = landCol(vWP.xz);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.95,.22,gWater);'); };
const land = new T.Group(); scene.add(land);
{ // 地面：広場のまわりは全周、遠くはカメラが向く側だけ
  const nr = 110, ns = 168, R = (j) => 760 * pow(j / nr, 2.05), mk = (j0, j1, i0, i1) => { const P = [], I = [], w = i1 - i0 + 1; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const r = R(j), a = i / ns * TAU, x = cos(a) * r, z = sin(a) * r; P.push(x, landY(x, z), z); } for (let j = 0; j < j1 - j0; j++) for (let i = 0; i < i1 - i0; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; I.push(a, b, c, b, d, c); } const g = new T.BufferGeometry(), N = []; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); for (let i = 0; i < P.length; i += 3) { const x = P[i], z = P[i + 2], e = max(.4, hypot(x, z) * .012); fA.set(landY(x - e, z) - landY(x + e, z), 2 * e, landY(x, z - e) - landY(x, z + e)).normalize(); N.push(fA.x, fA.y, fA.z); } g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); const m = new T.Mesh(g, landMat); m.receiveShadow = true; land.add(m); };
  mk(0, 32, 0, ns); for (let k = 0; k < 4; k++) mk(32, nr, 98 + k * 14, 98 + (k + 1) * 14);
}

/* ---- 木や草の部品 ---- */
const Trees = {
  // q：0=近くの形 1=中くらい 2=遠く。大きさと色は同じで、面の数だけがちがう
  puff: (a, b, q = 0) => { const k = new Kit(), o = { rough: .85, fuzz: .5 }; k.add(q ? cyl(6 - q) : rcyl(.2, .13, 1.5, .04, 8), 0x9b6a45, q ? { p: [0, .7, 0], s: [.185, 1.5, .185], rough: .85 } : { rough: .85 }); if (q < 2) [[0, 2.3, 0, 1.15], [.75, 1.8, .2, .8], [-.7, 1.9, .3, .82], [.1, 1.75, .75, .78], [-.1, 1.85, -.75, .8], [.15, 3.05, .05, .72]].forEach((c, i) => { if (!q || i !== 4) k.add(q ? sph(8, 6) : sph(11, 8), a, { ...o, p: c.slice(0, 3), s: [c[3], c[3] * .92, c[3]].map((v) => v * (q ? 1.025 : 1)), top: b }); }); else [[0, 2.3, 0, 1.15], [.75, 1.8, .2, .8], [-.7, 1.9, .3, .82], [.1, 1.75, .75, .78], [.15, 3.05, .05, .72]].forEach((c) => k.add(sph(5, 4), a, { ...o, p: c.slice(0, 3), s: [c[3] * 1.1, c[3] * .98, c[3] * 1.1], top: b })); return k; },
  round: (a, b, q = 0) => { const k = new Kit(); k.add(q ? cyl(6 - q) : rcyl(.17, .11, 1.3, .04, 8), 0xa87750, q ? { p: [0, .6, 0], s: [.16, 1.3, .16], rough: .85 } : { rough: .85 }); k.add([sph(16, 12), sph(10, 8), sph(7, 5)][q], a, { p: [0, 2.35, 0], s: [1.05, 1.45, 1.05].map((v) => v * [1, 1.02, 1.055][q]), top: b, rough: .8, fuzz: .5 }); return k; },
  pine: (a, b, q = 0) => { const k = new Kit(); k.add(q ? cyl(6 - q) : rcyl(.2, .14, .8, .03, 8), 0x8a5d3e, q ? { p: [0, .35, 0], s: [.2, .8, .2], rough: .85 } : { rough: .85 }); [[.65, 1.25, 1.5], [1.45, 1, 1.35], [2.2, .74, 1.2]].forEach(([y, r, h]) => { const e = [1, 1.03, 1.08][q], prof = q ? (q > 1 ? [[r * e, .1], [r * .46 * e, h * .66], [0, h]] : [[r * .96 * e, .04], [r * e, .13], [r * .4 * e, h * .72], [0, h]]) : /* 遠くの形は、上からしか見えないので底を持たない */ [[0, 0], [r * .92, .02], [r, .12], [r * .86, .3], [r * .4, h * .72], [0, h]]; k.add(lathe(prof, [12, 9, 6][q]), a, { p: [0, y, 0], top: b, rough: .85, fuzz: .3 }); }); return k; },
  bush: (a, b, l = 0) => { const k = new Kit(); [[0, .35, 0, .55], [.45, .27, .1, .4], [-.42, .28, .12, .42]].forEach((q) => k.add(l ? sph(6, 5) : sph(9, 7), a, { p: q.slice(0, 3), s: [q[3], q[3] * .85, q[3]].map((v) => v * (l ? 1.05 : 1)), top: b, rough: .85, fuzz: .5 })); return k; },
  tuft: () => { const k = new Kit(); for (let i = 0; i < 4; i++) k.add(cone(4), 0x74bb48, { p: [cos(i * 1.6) * .07, .15, sin(i * 1.6) * .07], s: [.035, .34 + i * .03, .035], r: [sin(i * 1.6) * .3, 0, -cos(i * 1.6) * .3], top: 0xc4ec7c, rough: .9 }); return k; },
  dot: (p, c, big = 1) => { const k = new Kit(); k.add(cyl(3), 0x5fb04a, { p: [0, .24, 0], s: [.035, .5, .035], rough: .8 }); k.add(sph(6, 3), p, { p: [0, .54, 0], s: [.33 * big, .07, .33 * big], rough: .6, fuzz: .5, glow: .35 }); k.add(sph(4, 3), c, { p: [0, .57, 0], s: [.11 * big, .08, .11 * big], rough: .6, glow: .35 }); return k; },
  flower: (p, c, big = 1, lo = false) => { const k = new Kit(); k.add(cyl(5), 0x5fb04a, { p: [0, .24, 0], s: [.035, .5, .035], rough: .8 }); k.add(sph(5, 3), 0x6cc152, { p: [.12, .16, 0], s: [.13, .03, .06], r: [0, 0, .5] }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.add(lo ? sph(5, 3) : sph(6, 5), p, { p: [cos(a) * .19 * big, .53, sin(a) * .19 * big], s: [.17 * big * (lo ? 1.09 : 1), .06, .13 * big * (lo ? 1.09 : 1)], r: [0, -a, .28], o: 'YXZ', rough: .6, fuzz: .5, glow: .35 }); } k.add(lo ? sph(6, 4) : sph(7, 5), c, { p: [0, .56, 0], s: [.11 * big, .08, .11 * big], rough: .6, glow: .35 }); return k; },
};
function gable(k, w, h, d, color, p, o = {}) { k.add(cached(`gb${w}_${h}_${d}`, () => { const g = extrude(polyShape([[-d / 2, 0], [d / 2, 0], [0, h]]), w - .1, .05, 2); g.translate(0, 0, -(w - .1) / 2); g.rotateY(PI / 2); return g; }), color, { p, rough: .6, ...o }); }
function window3(k, x, y, z, w = .7, h = .8, c = 0xffffff, g = 0x9fdcf4) { k.add(rbox(w + .16, h + .16, .12, .05), c, { p: [x, y, z] }); k.add(rbox(w, h, .1, .04), g, { p: [x, y, z + .035], rough: .12, glow: .9, top: 0xe6fbff }); k.add(box(), c, { p: [x, y, z + .09], s: [.05, h, .03] }); k.add(box(), c, { p: [x, y, z + .09], s: [w, .05, .03] }); }
function door3(k, x, y, z, w = .9, h = 1.5, c = 0x3fa7a0) { k.add(rbox(w + .2, h + .1, .1, .05), 0xffffff, { p: [x, y + h / 2, z] }); k.add(rbox(w, h, .12, .05), c, { p: [x, y + h / 2, z + .03] }); k.add(rbox(w * .6, h * .32, .06, .03), 0xd9f5ff, { p: [x, y + h * .7, z + .08], rough: .12, glow: .8 }); k.add(sph(8, 6), 0xffcf4a, { p: [x + w * .34, y + h * .45, z + .12], s: .055, metal: .6, rough: .25 }); }

/* ---- 気球の広場（木の円い台・旗・ランタン・ひも） ---- */
const PAD_Y = .5, padLamps = [];
const plaza = (() => {
  const k = new Kit(), R = 5.4; k.add(rcyl(R + .25, R + .1, .34, .08, 64), 0xc98f5b, { p: [0, 0, 0], rough: .8 }); const N = 18; for (let i = 0; i < N; i++) { const x = (i + .5) / N * 2 - 1, l = sqrt(max(0, 1 - x * x)) * R * 2 - .1; if (l > .6) k.add(rbox(R * 2 / N - .05, .16, l, .04, 1), i % 2 ? 0xf0bd83 : 0xe6ad70, { p: [x * R, PAD_Y - .08, 0], rough: .75 }); }
  k.add(torus(R - .12, .13, 8, 72), 0xe5564a, { p: [0, PAD_Y, 0], r: [PI / 2, 0, 0], rough: .6 }); k.add(cached('padst', () => { const g = extrude(starShape(2.95, 1.75, 5), .02, .015, 1); g.rotateX(-PI / 2); return g; }), 0xffd76a, { p: [0, PAD_Y - .005, 0], r: [0, PI, 0], rough: .7 }); k.add(torus(3.35, .05, 6, 60), 0xffffff, { p: [0, PAD_Y, 0], r: [PI / 2, 0, 0], rough: .7 });
  for (let i = 0; i < 3; i++) k.add(rbox(2.6 - i * .1, .17, .6, .05), 0xd89c62, { p: [0, .06 + i * .14, R + .75 - i * .36], rough: .8 });
  // 柱・旗・ランタン
  const posts = []; for (let i = 0; i < 10; i++) { const a = PI * (.5 + (i + .5 + (i > 4 ? 1 : 0) * 0) / 10 * 2) + .0; const an = PI / 2 + .82 + i / 9 * (TAU - 1.64), x = cos(an) * (R + 1.1), z = sin(an) * (R + 1.1), h = 2.5; void a; posts.push(V(x, h, z)); k.add(rcyl(.1, .075, h, .03, 10), 0xfff3df, { p: [x, 0, z], rough: .6 }); for (let q = 0; q < 3; q++) k.add(rcyl(.1, .1, .16, .02, 10), 0xe5564a, { p: [x, .4 + q * .7, z] }); padLamps.push(V(x, h + .2, z)); }
  for (let i = 0; i < posts.length - 1; i++) { const a = posts[i], b = posts[i + 1]; for (let j = 0; j <= 14; j++) { const u = j / 14, p = a.clone().lerp(b, u); p.y -= .3 + sin(u * PI) * .45; k.add(sph(5, 4), 0xffffff, { p: [p.x, p.y, p.z], s: [.03, .03, .03] }); } }
  // くいと、つなぎひも・荷物
  for (const [x, z] of [[-3.4, 2.1], [3.4, 2.1], [-3.4, -2.2], [3.4, -2.2]]) { k.add(rcyl(.13, .1, .46, .04, 10), 0x8a5a3c, { p: [x, PAD_Y - .02, z], r: [0, 0, sign(x) * .25] }); k.add(torus(.13, .035, 6, 14), 0xffcf4a, { p: [x - sign(x) * .08, PAD_Y + .33, z], r: [PI / 2, 0, 0], metal: .5, rough: .3 }); }
  const cr = (x, y, z, s, c, r = 0) => { k.add(rbox(s, s, s, .06), c, { p: [x, y + s / 2, z], r: [0, r, 0], rough: .8 }); for (const e of [-1, 1]) k.add(rbox(s + .05, s * .13, s + .05, .03, 1), 0xb87a4a, { p: [x, y + s / 2 + e * s * .4, z], r: [0, r, 0] }); }; cr(-7.4, 0, 2.6, 1.05, 0xe3a868, .3); cr(-8.5, 0, 2.1, .85, 0xd99a5a, -.2); cr(-7.6, 1.05, 2.5, .7, 0xf0bd83, .7);
  for (const [x, z, c] of [[7.3, 2.9, 0xf7e3bd], [7.9, 2.4, 0xeed3a4], [7.5, 2.1, 0xf7e3bd]]) { k.add(lathe([[0, 0], [.36, .02], [.46, .24], [.42, .52], [.2, .74], [.14, .8], [.24, .96], [0, .95]], 18), c, { p: [x, 0, z], rough: .9, fuzz: .4 }); k.add(torus(.17, .05, 6, 14), 0x4db8ff, { p: [x, .79, z], r: [PI / 2, 0, 0] }); }
  // 風見（ふきながし）
  k.add(rcyl(.09, .06, 4.6, .03, 10), 0xfff3df, { p: [6.7, 0, -9] }); k.add(sph(10, 8), 0xffcf4a, { p: [6.7, 4.66, -9], s: .13, metal: .5, rough: .3 });
  const m = k.mesh(M.prop, true, true); land.add(m); const sock = new T.Group(), sk = new Kit(); for (let i = 0; i < 6; i++) sk.add(rcyl(.3 - i * .033, .3 - i * .033 - .03, .36, .01, 16), i % 2 ? 0xffffff : 0xff7a4a, { p: [.2 + i * .34, 0, 0], r: [0, 0, -PI / 2], rough: .8 }); const sm = sk.mesh(M.two, true); sock.add(sm); sock.position.set(6.7, 4.3, -9); land.add(sock); return { sock }; })();
// つなぎひも（離陸するとほどけて落ちる）
const ropes = (() => { const g = new T.Group(); land.add(g); const L = [[-3.4, 2.1], [3.4, 2.1], [-3.4, -2.2], [3.4, -2.2]].map(([x, z]) => { const m = new T.Mesh(new T.CylinderGeometry(.035, .035, 1, 6), new T.MeshStandardMaterial({ color: 0xfff0d0, roughness: .9 })); m.castShadow = true; g.add(m); return { m, a: V(x - sign(x) * .08, PAD_Y + .34, z), sx: sign(x), sz: sign(z) }; }); return { off: 0, update(rig) { g.visible = this.off < 1; for (const q of L) { pB.set(q.sx * 1.4, .9, q.sz * .7).applyMatrix4(rig.g.matrixWorld); const e = sstep(0, 1, this.off); pB.lerp(fA.copy(q.a).add(fB.set(q.sx * .8, -.2, q.sz * .5)), e); fA.subVectors(pB, q.a); const l = fA.length(); q.m.position.copy(q.a).addScaledVector(fA, .5); q.m.scale.set(1, l, 1); q.m.quaternion.setFromUnitVectors(fB.set(0, 1, 0), fA.normalize()); } } }; })();
