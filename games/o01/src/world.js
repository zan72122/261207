// 森：まるい道の真ん中に切り株の舞台。φは道の角度（カメラから見て右が＋）
import { Mesh, Group, InstancedMesh, BufferGeometry, BufferAttribute, PlaneGeometry, SphereGeometry, CylinderGeometry, LatheGeometry, Vector2, Vector3, Matrix4, Quaternion, Euler, Color, DirectionalLight, HemisphereLight, BackSide, DoubleSide, Vector4 } from 'three';
import { U, lam, raw } from './shade.js';
import { clay, ell, cap, rgb, mixc, sm } from './clay.js';
import { rng } from './voices.js';
export const R = 17, ST = 1.4, TOP = ST + .55;                     // 道の半径・丘の高さ・切り株の上
export const PHI = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * Math.PI / 4);
export const at = (phi, r, y = 0) => new Vector3(Math.sin(phi) * r, y, Math.cos(phi) * r);
const PO = at(PHI[2], 13.4), BRK = PHI[4];
const ang = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export { ang };
export const brookX = r => .35 * Math.sin(r * .55) * (1 - Math.exp(-(((r - 13.8) / 2.2) ** 2)));
const bw = r => .95 + 1.05 * Math.exp(-(((r - 13.8) / 1.35) ** 2));
export function H(x, z) {
  const r = Math.hypot(x, z), p = Math.atan2(x, z); let h = ST * sm(9.6, 4.9, r);
  const n = Math.sin(x * .41 + 1.3) * Math.cos(z * .37) * .5 + Math.sin(x * .9 - z * .7) * .22; const off = sm(1.5, 4, Math.abs(r - R));
  h += n * .32 * off * sm(5, 9, r) + sm(24, 40, r) * 4.2 + sm(23, 27, r) * .35;
  const pd = Math.hypot(x - PO.x, z - PO.z); h -= .62 * sm(2.75, 1.5, pd); h += .1 * sm(3.4, 2.7, pd) * sm(2, 2.7, pd);
  const d = ang(p - BRK) * r - brookX(r); if (r > 8.6 && Math.abs(ang(p - BRK)) < 1) { const w = bw(r); h -= .6 * sm(w + .3, w - .5, Math.abs(d)) * sm(8.6, 9.8, r); } return h;
}
export const walkY = (phi, r) => { const q = at(phi, r), d = Math.abs(ang(phi - BRK) * r - brookX(r)); return Math.max(H(q.x, q.z), d < 1.7 ? .34 * Math.sqrt(Math.max(0, 1 - (d / 1.7) ** 2)) + .02 : -9); };

const V = (a, n) => new BufferAttribute(new Float32Array(a), n);
// ── 葉っぱ：1枚ずつ折り目のある小さな面。玉の外向きを法線にして、ふんわり見せる
function leaves(blobs, size, seed, cA, cB, cIn) {
  const r = rng(seed), P = [], N = [], C = [], I = [], a = rgb(cA), b = rgb(cB), d = rgb(cIn), q = new Quaternion(), X = new Vector3(), up = new Vector3(0, 1, 0);
  let ymin = 1e9, ymax = -1e9; for (const [c, R] of blobs) { ymin = Math.min(ymin, c[1] - R[1]); ymax = Math.max(ymax, c[1] + R[1]); }
  for (const [c, R, n] of blobs) for (let i = 0; i < n; i++) {
    const u = 1 - 2 * (i + .5) / n, t = i * 2.39996 + r(), s = Math.sqrt(1 - u * u), dir = new Vector3(Math.cos(t) * s, u, Math.sin(t) * s), k = .72 + .34 * Math.pow(r(), .6);
    const p = new Vector3(c[0] + dir.x * R[0] * k, c[1] + dir.y * R[1] * k, c[2] + dir.z * R[2] * k), nn = dir.clone().add(new Vector3(0, .25, 0)).normalize();
    const f = dir.clone().multiplyScalar(.75).add(new Vector3(r() - .5, r() - .75, r() - .5).multiplyScalar(1.5)).normalize(); q.setFromUnitVectors(up, f); q.multiply(new Quaternion().setFromAxisAngle(up, r() * 6.28));
    const L = size * (.7 + r() * .6), W = L * .36, o = P.length / 3, inn = (k - .72) / .34, hy = (p.y - ymin) / (ymax - ymin), v = .8 + r() * .35, m = Math.min(1, Math.max(0, hy * .75 + (r() - .5) * .5));
    for (const [x, y, z] of [[0, 0, 0], [W * .9, L * .32, .06 * L], [W * .62, L * .74, .02 * L], [0, L, -.1 * L], [-W * .62, L * .74, .02 * L], [-W * .9, L * .32, .06 * L]]) { X.set(x, y, z).applyQuaternion(q).add(p); P.push(X.x, X.y, X.z); N.push(nn.x, nn.y, nn.z); const ao = (.42 + .58 * inn) * (.62 + .38 * hy) * v; for (let j = 0; j < 3; j++) C.push((a[j] + (b[j] - a[j]) * m) * ao + d[j] * (1 - inn) * .25); }
    I.push(o, o + 1, o + 2, o, o + 2, o + 3, o, o + 3, o + 4, o, o + 4, o + 5);
  }
  const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('normal', V(N, 3)); g.setAttribute('color', V(C, 3)); g.setIndex(I); return g;
}
export function merge(gs) { const P = [], N = [], C = [], I = []; for (const g of gs) { const o = P.length / 3, p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array, i = g.index ? g.index.array : [...Array(p.length / 3).keys()]; for (let k = 0; k < p.length; k++) { P.push(p[k]); N.push(n[k]); C.push(c[k]); } for (const k of i) I.push(k + o); } const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('normal', V(N, 3)); g.setAttribute('color', V(C, 3)); g.setIndex(I); return g; }
export function tint(g, f) { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3); g.setAttribute('color', new BufferAttribute(c, 3)); return g; }
function trunk(pts, r0, r1, cA, cB, seg = 9, flare = 1.7) {           // 折れ線にそった幹
  const P = [], N = [], C = [], I = [], a = rgb(cA), b = rgb(cB), n = pts.length; for (let i = 0; i < n; i++) { const t = i / (n - 1), rr = (r0 + (r1 - r0) * t) * (1 + (flare - 1) * Math.exp(-t * 9)); for (let j = 0; j <= seg; j++) { const w = j / seg * 6.2832, bump = 1 + .07 * Math.sin(w * 3 + i) + .05 * Math.sin(w * 5 - i * 1.7) + (i === 0 ? .18 * Math.max(0, Math.sin(w * 4)) : 0); P.push(pts[i][0] + Math.cos(w) * rr * bump, pts[i][1], pts[i][2] + Math.sin(w) * rr * bump); N.push(Math.cos(w), .1, Math.sin(w)); const k = .5 + .5 * Math.sin(w * 7 + i * 2.1) * .6, ao = .55 + .45 * Math.min(1, t * 6); for (let q = 0; q < 3; q++) C.push((a[q] + (b[q] - a[q]) * k) * ao); if (i && j < seg) { const o = i * (seg + 1) + j; I.push(o, o + 1, o - seg - 1, o + 1, o - seg, o - seg - 1); } } }
  const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('normal', V(N, 3)); g.setAttribute('color', V(C, 3)); g.setIndex(I); return g;
}
export { trunk, leaves };
function tiers(seed) {                                              // もみの木：かさを重ねる
  const r = rng(seed), P = [], N = [], C = [], I = [], a = rgb('#1f7a5a'), b = rgb('#7cc46a'); for (let k = 0; k < 8; k++) { const t = k / 7, y0 = 1.5 + k * .78, RR = 1.75 * (1 - t * .84), n = (150 * (1 - t * .72)) | 0; for (let i = 0; i < n; i++) { const w = i * 2.39996 + r() * .3, u = Math.sqrt((i + .5) / n), c = Math.cos(w), s = Math.sin(w), x = c * RR * u, z = s * RR * u, y = y0 + .62 * (1 - u) * (1.1 - t * .4) - .3 * u * u, L = .4 * (1 - t * .35), W = .085, o = P.length / 3, dy = -.42 - r() * .25, e = r() * .3 - .15; for (const [p, q] of [[0, 0], [1, .3], [0, 1], [-1, .3]]) { P.push(x + c * L * q - s * W * p + e * q * s, y + dy * L * q + (p ? .03 : 0), z + s * L * q + c * W * p - e * q * c); N.push(c * .75, .75, s * .75); const ao = (.35 + .65 * u) * (.7 + .4 * r()); for (let j = 0; j < 3; j++) C.push((a[j] + (b[j] - a[j]) * (u * u * .7 * q + t * .2)) * ao); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } }
  const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('normal', V(N, 3)); g.setAttribute('color', V(C, 3)); g.setIndex(I); return g;
}
const M4 = (p, ry, s, tilt = 0) => new Matrix4().compose(p, new Quaternion().setFromEuler(new Euler(tilt, ry, tilt * .6)), typeof s === 'number' ? new Vector3(s, s, s) : s);

export class World {
  constructor(scene, seed = 1) {
    this.scene = scene; this.r = rng(seed); this.sectors = []; this.nat = []; this.lights(); this.mat();
  }
  lights() {
    this.sun = new DirectionalLight('#fff', 1); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); Object.assign(this.sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -13, near: 1, far: 70 }); this.sun.shadow.bias = -.0007; this.sun.shadow.normalBias = .045; this.sun.shadow.radius = 2.2;
    this.hemi = new HemisphereLight('#fff', '#888', 1); this.scene.add(this.sun, this.sun.target, this.hemi);
  }
  mat() {
    this.M = {
      leaf: lam({ leaf: 1, double: 1, sway: '(position.y*.28+.25)', key: 'leaf', frag: 'diffuseColor.rgb=mood(diffuseColor.rgb,vWP,1.);' }), bark: lam({ key: 'bark', sway: '(position.y*.05)', frag: 'diffuseColor.rgb*=.78+.44*texture2D(uNoise,vec2(vWP.x*.9+vWP.z*.9,vWP.y*.22)).g;' }),
      grass: lam({ leaf: 1, double: 1, key: 'grass', sway: '(position.y*2.2)', frag: 'diffuseColor.rgb=mood(diffuseColor.rgb,vWP,.55);' }),
      flower: lam({ leaf: 1, double: 1, key: 'flower', sway: '(position.y*1.6)', vert: 'float hs=fract(sin(float(gl_InstanceID)*12.9898+instanceMatrix[3][0])*43758.5453); float gb=smoothstep(hs*.92,hs*.92+.1,uBloom); transformed*=gb*(1.+.16*uPulse*sin(uBeat*3.14159+hs*3.));' }),
      solid: lam({ key: 'solid', fuzz: .12 }),
    };
  }
  scatter(geo, mat, list, { shadow = true, S = 16, cast = shadow, w = .68 } = {}) {
    const B = Array.from({ length: S }, () => []); for (const o of list) B[Math.floor((Math.atan2(o.p.x, o.p.z) + Math.PI) / (2 * Math.PI) * S) % S].push(o);
    B.forEach((L, i) => { if (!L.length) return; const m = new InstancedMesh(geo, mat, L.length); L.forEach((o, k) => { (o.at ||= []).push([m, k]); m.setMatrixAt(k, M4(o.p, o.ry || 0, o.s ?? 1, o.tilt || 0)); m.setColorAt(k, o.c || WHITE); }); m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); m.boundingSphere.radius += .6; this.scene.add(m); this.sectors.push({ m, phi: (i + .5) / S * 2 * Math.PI - Math.PI, far: L.every(o => Math.hypot(o.p.x, o.p.z) > 18.4), L, w: cast ? w : 0 }); });
  }
  // 最初の1枚に必要なもの
  first() { this.sky(); this.ground(); this.backdrop(); this.stump(); this.trees(); }
  second() { this.water(); this.grass(); this.flowers(); this.undergrowth(); }
  sky() {
    const s = new Mesh(new SphereGeometry(120, 32, 20), raw({ side: BackSide, depthWrite: false, uniforms: this.moonU = { uMD: { value: new Vector3(0, .3, -1) } }, v: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }', f: `varying vec3 d; uniform vec3 uMD;
    void main(){ vec3 v=normalize(d); float y=v.y; vec3 c=mix(uSkyH,uSkyT,pow(clamp(y*1.9,0.,1.),.62)); float s=max(dot(v,uSun),0.); c+=uSkyS*(pow(s,6.)*.35+pow(s,40.)*.5);
     vec2 q=v.xz/(max(y,.0)+.32); float n=texture2D(uNoise,q*.07+vec2(uT*.0012,0.)).r*.62+texture2D(uNoise,q*.19+vec2(uT*.002,.3)).g*.38; float cl=smoothstep(.5,.68,n)*smoothstep(.0,.22,y); c=mix(c,mix(uSkyH*1.12,uSkyS+uSkyH,.35+.4*s),cl*.72*(1.-uStar*.7));
     if(uStar>.01){ vec2 g=vec2(atan(v.x,v.z)*22.,y*30.); vec2 id=floor(g); vec4 h=texture2D(uNoise,(id+.5)/128.*vec2(1.,7.)); vec2 f=fract(g)-.5-(h.rg-.5)*.9; float r2=fract(h.b*91.7); float st=smoothstep(.11*r2+.03,0.,length(f))*step(.45,r2); c+=st*uStar*(.6+.4*sin(uT*(1.+r2*3.)+r2*50.))*vec3(1.,.95,.82)*smoothstep(.02,.2,y); }
     if(uMoon>.01){ float m=dot(v,uMD); float a=acos(clamp(m,-1.,1.)); float disc=smoothstep(.172,.166,a); vec3 r=normalize(cross(uMD,vec3(0.,1.,0.))); vec2 mp=vec2(dot(v,r),v.y-uMD.y)*4.; float cr=texture2D(uNoise,mp*.16+.2).r*.6+texture2D(uNoise,mp*.4).g*.4; c=mix(c,mix(vec3(1.,.93,.70),vec3(1.,.80,.50),smoothstep(.45,.62,cr)*.55)*(1.05-.4*a/.17),disc*uMoon); c+=vec3(1.,.74,.42)*uMoon*(exp(-max(a-.17,0.)*7.)*.38+exp(-max(a-.17,0.)*22.)*.3)*(1.-disc); }
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }` })); s.frustumCulled = false; s.renderOrder = -10; this.scene.add(s);
  }
  ground() {
    const P = [], N = [], I = [], rs = []; let r = 0; while (r < 76) { rs.push(r); r += r < 30 ? (r > 8 && r < 20 ? .34 : .6) : 4; } const A = 200;
    for (const q of rs) for (let j = 0; j <= A; j++) { const a = j / A * 2 * Math.PI, x = Math.sin(a) * q, z = Math.cos(a) * q, e = .12, h = H(x, z); P.push(x, h, z); const n = new Vector3(h - H(x + e, z), e, h - H(x, z + e)).normalize(); N.push(n.x, n.y, n.z); }
    for (let i = 0; i < rs.length - 1; i++) for (let j = 0; j < A; j++) { const o = i * (A + 1) + j; I.push(o, o + A + 1, o + 1, o + 1, o + A + 1, o + A + 2); }
    const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('normal', V(N, 3)); g.setIndex(I); g.computeBoundingSphere();
    const m = new Mesh(g, lam({ vc: false, color: '#ffffff', key: 'ground', frag: `
     vec2 q=vWP.xz; float rr=length(q); vec4 n1=texture2D(uNoise,q*.05), n2=texture2D(uNoise,q*.21), n3=texture2D(uNoise,q*.8); float e=(n2.r-.5)*1.5+(n3.g-.5)*.5;
     vec3 g1=vec3(.115,.290,.045), g2=vec3(.270,.455,.060), g3=vec3(.045,.185,.060); vec3 gc=mix(g3,mix(g1,g2,smoothstep(.35,.7,n1.r+(n3.r-.5)*.3)),smoothstep(.28,.55,n1.g+(n2.b-.5)*.4)); gc*=.82+.36*n3.b;
     float path=1.-smoothstep(1.05,1.75,abs(rr-17.)+e); path=max(path,(1.-smoothstep(4.6,5.6,rr+e*.8))*.9); vec3 pc=mix(vec3(.50,.29,.13),vec3(.70,.47,.23),n2.g)*(.84+.32*n3.r); pc=mix(pc,vec3(.72,.62,.46),smoothstep(.66,.72,n3.a+n2.a*.12)*.6);
     float wet=smoothstep(.02,-.22,vWP.y); gc=mix(gc,vec3(.42,.34,.20)*(.7+.5*n3.r),smoothstep(.10,-.04,vWP.y+(n3.g-.5)*.12)); diffuseColor.rgb=mix(gc,pc,path*step(-.2,vWP.y))*(1.-.45*wet);`.replace('float path=', 'gc=mood(gc,vWP,.5); float path=') })); m.receiveShadow = true; this.scene.add(m); this.groundMesh = m;
  }
  backdrop() { // もやの向こうの森：影絵を3重に
    [[33, 9.5, .0, .9], [43, 13, .37, 1.15], [56, 17.5, .71, 1.35]].forEach(([r, h, o, k], i) => { const g = new CylinderGeometry(r, r, h, 72, 1, true); g.translate(0, h / 2 + 2.2 + i * .6, 0); const m = new Mesh(g, raw({ side: BackSide, uniforms: { o: { value: o }, k: { value: k }, hh: { value: h } }, v: 'varying vec2 u_; varying vec3 w; void main(){ u_=uv; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', f: `varying vec2 u_; varying vec3 w; uniform float o,k,hh;
     float tree(float x,float s){ float i=floor(x), f=fract(x)-.5; vec4 h=texture2D(uNoise,vec2((i+.5)/64.+s,s)); float ht=.42+h.r*.62; float wd=.36+.16*h.g; float round_=ht-pow(abs(f-(h.b-.5)*.25)/wd,2.2)*.42; float con=ht+.1-abs(f)*1.5; return h.a>.52?round_:con; }
     void main(){ float x=u_.x*floor(46.*k); float e=texture2D(uNoise,vec2(u_.x*9.,u_.y*1.5)+o).r-.5, e2=texture2D(uNoise,vec2(u_.x*34.,u_.y*5.)+o).g-.5; float t=max(max(tree(x+o*9.,o),tree(x*.77+3.3,o+.31)),tree(x*1.31+7.7,o+.57)*.88)+e*.14+e2*.12; if(u_.y>t) discard; float lit=smoothstep(-.28,.0,u_.y-t)*(.6+.8*(e2+.5)); vec3 c=mix(vec3(.035,.10,.055),vec3(.13,.26,.085),lit*.8+.2*u_.y); c=mood(c,w,.9); c*=(uSunC*.55+uSkyH*.55); c+=uStageC*uStage.w*.012; gl_FragColor=vec4(air(c,w),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }` })); m.renderOrder = -5 + i * -1; this.scene.add(m); });
  }
  stump() { // 舞台になる大きな切り株。年輪＝レコードのみぞ
    const pr = [[3.7, -.5], [3.25, -.15], [3.02, .1], [3.0, .38], [2.92, .5], [2.75, .55], [0, .55]].map(p => new Vector2(...p)), g = new LatheGeometry(pr, 72), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), r = Math.hypot(x, z); if (r > 2.7) { const k = 1 + .035 * Math.sin(a * 9) + .025 * Math.sin(a * 17 + 1) + (y < .2 ? .12 * Math.max(0, Math.sin(a * 5 + .6)) : 0); p.setX(i, x * k); p.setZ(i, z * k); } } g.computeVertexNormals();
    const m = new Mesh(g, lam({ vc: false, color: '#fff', key: 'stump', uniforms: this.stumpU = { uHit: { value: 0 } }, fpars: 'uniform float uHit;', frag: `float r_=length(vWP.xz); float an=texture2D(uNoise,normalize(vWP.xz+.0001)*.35+.5).r; float rg=.5+.5*sin((r_+an*.5)*17.); float top=smoothstep(.80,.95,normalize(vWN).y)*step(r_,2.86); vec3 wd=mix(vec3(.70,.47,.25),vec3(.88,.68,.42),rg)*(.86+.25*texture2D(uNoise,vWP.xz*.5).g); wd+=vec3(1.,.55,.2)*uHit*.5*exp(-pow((r_-(1.-uHit)*4.)*1.6,2.)); vec3 bk=mix(vec3(.17,.095,.05),vec3(.36,.22,.12),texture2D(uNoise,vec2(atan(vWP.x,vWP.z)*2.6,vWP.y*.3)).g); diffuseColor.rgb=mix(bk,wd,top);` })); m.position.y = ST; m.castShadow = m.receiveShadow = true; this.scene.add(m);
  }
  trees() {
    const r = this.r, birch = [], oak = [], fir = [];
    const free = (phi, rr) => { for (const a of PHI) if (Math.abs(ang(phi - a)) * rr < 3.3 && rr > 9 && rr < 20) return false; if (Math.abs(ang(phi - BRK)) * rr < 2.4) return false; return true; };
    for (let i = 0; i < 8; i++) for (const [o, rr, k] of [[.5, 13.2, 0], [.36, 9.9, 0], [.66, 10.4, 1]]) { const phi = (i + o + (r() - .5) * .12) * Math.PI / 4, q = rr + (r() - .5) * 1.4; if (Math.abs(ang(phi - BRK)) * q < 1.9) continue; const p = at(phi, q); p.y = H(p.x, p.z) - .1; (k === 1 && i % 3 === 0 ? fir : birch).push({ p, ry: r() * 6.28, s: (k === 2 ? .62 : .82) + r() * .3, c: tone(r, .1) }); }
    for (let i = 0; i < 64; i++) { const phi = (i + r() * .8) / 64 * 6.283, q = 20.8 + (i % 3) * 3.6 + r() * 2.4, p = at(phi, q); if (Math.abs(ang(phi - BRK)) * q < 2.2) continue; p.y = H(p.x, p.z) - .15; (r() < .24 ? fir : r() < .3 ? birch : oak).push({ p, ry: r() * 6.28, s: .85 + r() * .55, c: tone(r, .16) }); }
    const T = this.M, both = (t, l, L) => { for (const f of [o => Math.hypot(o.p.x, o.p.z) < 18.4, o => Math.hypot(o.p.x, o.p.z) >= 18.4]) { const q = L.filter(f); this.scatter(t, T.bark, q); this.scatter(l, T.leaf, q); } }; const bL = leaves([[[0, 5.1, 0], [1.25, 1.3, 1.25], 520], [[.8, 4.15, .35], [.9, .72, .85], 270], [[-.75, 4.5, -.35], [.92, .78, .9], 280], [[.1, 6.2, -.1], [.78, .75, .78], 210]], .27, 5, '#4a9c35', '#c6e04a', '#1d6a3a');
    const bT = merge([trunk([[0, 0, 0], [.03, .9, .02], [-.04, 2, .03], [.03, 3.2, -.02], [0, 4.6, 0], [0, 5.6, 0]], .2, .06, '#e9e2d0', '#b9ab95'), trunk([[0, 3, 0], [.35, 3.6, .15], [.75, 4.2, .3]], .07, .03, '#d9cfba', '#a99c86', 5, 1), trunk([[0, 3.3, 0], [-.35, 3.9, -.15], [-.7, 4.5, -.35]], .07, .03, '#d9cfba', '#a99c86', 5, 1)]);
    both(bT, bL, birch);
    const oL = leaves([[[0, 4.4, 0], [2.0, 1.6, 2.0], 520], [[1.55, 3.6, .5], [1.25, 1.0, 1.2], 260], [[-1.5, 3.8, -.4], [1.3, 1.05, 1.25], 270], [[.2, 5.75, .1], [1.3, 1.05, 1.3], 260], [[-.2, 3.45, 1.45], [1.15, .85, .95], 190]], .4, 9, '#2f8a3f', '#9ed048', '#12503a'), oT = merge([trunk([[0, 0, 0], [.08, 1, 0], [0, 2.2, .05], [.05, 3.6, 0], [0, 4.6, 0]], .42, .14, '#7a5638', '#4f3524'), trunk([[0, 2, 0], [.6, 2.8, .2], [1.3, 3.4, .5]], .16, .05, '#6f4e33', '#4a3222', 6, 1), trunk([[0, 2.2, 0], [-.6, 3, -.15], [-1.3, 3.6, -.4]], .15, .05, '#6f4e33', '#4a3222', 6, 1)]);
    both(oT, oL, oak);
    const fL = tiers(12), fT = trunk([[0, 0, 0], [0, 2, 0], [0, 6, 0]], .24, .05, '#6b4630', '#46301f');
    both(fT, fL, fir); for (const [L, hy, hr] of [[birch, 5.1, 1.35], [oak, 4.3, 2.1], [fir, 3.9, 1.35]]) for (const o of L) { o.k = 'tree'; o.hy = hy; o.hr = hr; this.nat.push(o); }
  }
  water() {
    this.waterU = { rip: { value: Array.from({ length: 8 }, () => new Vector4(0, 0, -9, 0)) } }; this.ripI = 0;
    const m = raw({ transparent: true, uniforms: this.waterU, v: 'attribute float ed; varying float e_; varying vec3 w; void main(){ e_=ed; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }', f: `varying vec3 w; varying float e_; uniform vec4 rip[8];
     void main(){ vec2 p=w.xz; float t=uT; vec4 t1=texture2D(uNoise,p*.13+vec2(t*.021,t*.013)), t2=texture2D(uNoise,p*.31-vec2(t*.03,-t*.024)); vec2 n=(t1.rg+t2.ba-1.)*.6; float ring=0.; for(int i=0;i<8;i++){ float a=t-rip[i].z; if(a<0.||a>2.6) continue; vec2 q=p-rip[i].xy; float d=length(q); float f=(d-a*1.5); float s=sin(f*13.)*exp(-f*f*7.)*exp(-a*1.5)*rip[i].w; n+=normalize(q+.0001)*s*.9; ring+=max(s,0.); }
      float e=abs(e_)+(t1.b-.5)*.16; vec3 lt=uSunC*.42+uSkyH*.6; vec3 N=normalize(vec3(-n.x,1.,-n.y)), V=normalize(cameraPosition-w); float fr=pow(1.-max(dot(N,V),0.),3.); vec3 R_=reflect(-V,N);
      vec3 sk=mix(uSkyH,uSkyT,clamp(R_.y*1.2,0.,1.)); sk=mix(vec3(.04,.17,.09)*lt*1.4,sk,smoothstep(.32,.7,R_.y+n.x*.8)); vec3 deep=mix(vec3(.010,.17,.25),vec3(.07,.46,.44),smoothstep(.35,.95,e))*lt;
      float ca=pow(1.-abs(texture2D(uNoise,p*.36+n*.05+vec2(t*.03,0.)).r-texture2D(uNoise,p*.43-vec2(0.,t*.035)).g)*2.2,7.); deep+=vec3(.20,.42,.34)*max(ca,0.)*(uSunC*.3+.06)*(.35+.65*e);
      vec3 c=mix(deep,sk,.14+.6*fr); vec3 hs=normalize(uSun+V); float gl=texture2D(uNoise,p*1.7+vec2(t*.05,-t*.07)).r*texture2D(uNoise,p*2.3-vec2(t*.06,t*.04)).g; c+=uSunC*smoothstep(.40,.52,gl)*pow(max(dot(normalize(N+vec3(n.y*.5,0.,n.x*.5)),hs),0.),9.)*.9; c+=uSkyS*pow(max(dot(R_,uSun),0.),10.)*.3;
      float fo=smoothstep(.80,.90,e+.05*sin(t*1.3+p.x*2.+p.y))*(.35+.65*smoothstep(.42,.60,t2.r+.10*sin(t*.9+e*30.))); c=mix(c,vec3(.80,.95,.92)*lt*1.15,fo*.55); c+=ring*vec3(.5,.62,.6)*(uSunC*.4+.3); c+=uStageC*uStage.w*.05; gl_FragColor=vec4(air(c,w),mix(.93,.55,smoothstep(.84,1.02,abs(e_))));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }` });
    const pg = new BufferGeometry(), pP = [], pE = [], pI = []; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 48; j++) { const a = j / 48 * 6.2832, q = 2.5 * i / 8; pP.push(Math.sin(a) * q, 0, Math.cos(a) * q); pE.push(i / 8); if (i && j < 48) { const o = i * 49 + j; pI.push(o, o + 1, o - 49, o + 1, o - 48, o - 49); } } pg.setAttribute('position', V(pP, 3)); pg.setAttribute('ed', V(pE, 1)); pg.setIndex(pI);
    const pd = new Mesh(pg, m); pd.position.set(PO.x, -.13, PO.z); pd.renderOrder = 1; this.scene.add(pd);
    const P = [], I = [], E = []; let k = 0; for (let q = 9.3; q < 34; q += .4) { const tp = .12 + .88 * sm(9.2, 11, q); for (const s of [-1, 0, 1]) { const a = BRK + (brookX(q) + s * (bw(q) + .1) * tp) / q, v = at(a, q); P.push(v.x, q < 10 ? -.16 + (10 - q) * .5 : -.16, v.z); E.push(s * (tp < .95 ? .97 : 1)); } if (k) for (const c of [0, 1]) { const o = k * 3 + c; I.push(o - 3, o - 2, o, o, o - 2, o + 1); } k++; } const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('ed', V(E, 1)); g.setIndex(I); m.side = DoubleSide; const br = new Mesh(g, m); br.frustumCulled = false; br.renderOrder = 1; this.scene.add(br);
    // 丸木橋
    const pl = []; for (let i = -5; i <= 5; i++) { const c = new CylinderGeometry(.17, .17, 2.9, 8); c.rotateX(Math.PI / 2); const x = i * .31; c.translate(x, .3 * Math.sqrt(Math.max(0, 1 - (x / 1.75) ** 2)) - .12, 0); tint(c, (a, b, z) => Math.abs(z) > 1.44 ? rgb('#d9ad72') : rgb(i % 2 ? '#8f6239' : '#a06f42')); pl.push(c); } const b = new Mesh(merge(pl), this.M.solid); b.position.copy(at(BRK + brookX(R) / R, R)); b.rotation.y = BRK; b.castShadow = b.receiveShadow = true; this.scene.add(b);
  }
  ripple(x, z, s = 1) { if (this.waterU) this.waterU.rip.value[this.ripI++ % 8].set(x, z, U.uT.value, s); }
  open(p, rr) { const phi = Math.atan2(p.x, p.z); if (Math.abs(rr - R) < 1.35 || rr < 5.3) return false; if (Math.hypot(p.x - PO.x, p.z - PO.z) < 2.75) return false; if (Math.abs(ang(phi - BRK) * rr - brookX(rr)) < bw(rr) + .2) return false; return true; }
  grass() {
    const P = [], N = [], C = [], I = [], r = rng(4), a = rgb('#2f6b2a'), b = rgb('#a6cf4d'); for (let i = 0; i < 5; i++) { const t = r() * 6.28, x = Math.cos(t) * .1 * r() * 2, z = Math.sin(t) * .1 * r() * 2, h = .2 + r() * .24, w = .024, lx = (r() - .5) * .3, lz = (r() - .5) * .3, cx = Math.cos(t + 1), cz = Math.sin(t + 1), o = P.length / 3; for (const [u, s] of [[0, 1], [0, -1], [.55, .8], [.55, -.8], [1, 0]]) { P.push(x + cx * w * s + lx * u * u, h * u, z + cz * w * s + lz * u * u); N.push(lx * .5, 1, lz * .5); for (let j = 0; j < 3; j++) C.push(a[j] + (b[j] - a[j]) * u); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
    const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('normal', V(N, 3)); g.setAttribute('color', V(C, 3)); g.setIndex(I); const L = []; for (let i = 0; i < 9500; i++) { const q = i % 5 < 3 ? 13.2 + r() * 6.4 : 5.4 + Math.pow(r(), .7) * 14, phi = r() * 6.283, p = at(phi, q); if (!this.open(p, q)) continue; const e = Math.abs(q - R); p.y = H(p.x, p.z) - .01; L.push({ p, ry: r() * 6.28, s: (.8 + r() * .75) * (e < 1.9 ? .7 : 1), c: tone(r, .16) }); }
    this.scatter(g, this.M.grass, L, { cast: false, S: 20 });
  }
  /*@意味 咲いていく花*/ flowers() {
    const r = rng(8); const mk = (petal, core, n, sz) => { const P = [], N = [], C = [], I = [], pc = rgb(petal), cc = rgb(core), gc = rgb('#4b8f3a'); const v = (x, y, z, c, nx = 0, nz = 0) => { P.push(x, y, z); N.push(nx, 1, nz); C.push(...c); return P.length / 3 - 1; }; const h = .34; const s = [v(-.008, 0, 0, gc), v(.008, 0, 0, gc), v(-.006, h, 0, gc), v(.006, h, 0, gc)]; I.push(s[0], s[1], s[2], s[1], s[3], s[2]); for (let i = 0; i < n; i++) { const a = i / n * 6.283, c = Math.cos(a), d = Math.sin(a), w = 2.2 / n; const o = v(c * .01, h, d * .01, pc.map(x => x * .75)), A = v(Math.cos(a - w) * sz * .65, h + .035, Math.sin(a - w) * sz * .65, pc, c * .4, d * .4), B = v(c * sz, h + .02, d * sz, pc.map(x => Math.min(1, x * 1.15)), c * .5, d * .5), D = v(Math.cos(a + w) * sz * .65, h + .035, Math.sin(a + w) * sz * .65, pc, c * .4, d * .4); I.push(o, A, B, o, B, D); } const k0 = v(0, h + .05, 0, cc); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283; I.push(k0, v(Math.cos(a) * sz * .26, h + .02, Math.sin(a) * sz * .26, cc), v(Math.cos(b) * sz * .26, h + .02, Math.sin(b) * sz * .26, cc)); } const g = new BufferGeometry(); g.setAttribute('position', V(P, 3)); g.setAttribute('normal', V(N, 3)); g.setAttribute('color', V(C, 3)); g.setIndex(I); return g; };
    [['#fff7ee', '#ffc531', 8, .1, 420], ['#ff9cc2', '#ffe08a', 5, .11, 380], ['#8fb6ff', '#fff3b0', 5, .09, 320], ['#ffd34f', '#f09a2c', 6, .09, 340]].forEach(([p, c, n, s, N], q) => { const L = [], cl = Array.from({ length: 34 }, () => [r() * 6.283, r() < .75 ? 14.4 + r() * 1.1 : 6 + r() * 7]); for (let i = 0; i < N; i++) { const [a, d] = cl[(r() * cl.length) | 0], x = at(a + (r() - .5) * 1.7 / d * 1.4, d + (r() - .5) * 1.6), rr = Math.hypot(x.x, x.z); if (!this.open(x, rr)) continue; x.y = H(x.x, x.z); L.push({ p: x, ry: r() * 6.28, s: .85 + r() * .8, tilt: (r() - .3) * .35 }); } this.scatter(mk(p, c, n, s), this.M.flower, L, { cast: false, S: 12 }); });
  }
  undergrowth() {
    const r = rng(15); // しげみ・きのこ・石・しだ
    const bu = leaves([[[0, .42, 0], [.62, .5, .6], 300], [[.5, .3, .15], [.42, .36, .42], 140], [[-.46, .32, -.1], [.45, .38, .44], 150]], .19, 21, '#2f8a45', '#a6d64c', '#125038'), L = []; for (let i = 0; i < 64; i++) { const phi = r() * 6.283, q = i % 4 ? 11 + r() * 1.8 : 18.6 + r() * 3, p = at(phi, q); if (PHI.some(a => Math.abs(ang(phi - a)) * q < 2.6) && q < 18 || !this.open(p, q)) continue; p.y = H(p.x, p.z) - .05; L.push({ p, ry: r() * 6.28, s: .7 + r() * .7, c: tone(r, .18) }); } this.scatter(bu, this.M.leaf, L, { w: .45 }); for (const o of L) { o.k = 'bush'; o.hy = .42; o.hr = .7; this.nat.push(o); }
    const cp = new LatheGeometry([[.05, .17], [.17, .15], [.215, .17], [.19, .26], [.1, .33], [0, .34]].map(p => new Vector2(...p)), 16), stm = new LatheGeometry([[.075, 0], [.055, .08], [.05, .18]].map(p => new Vector2(...p)), 9), dots = rng(3); const mk = (c1, c2) => merge([tint(cp.clone(), (x, y, z) => { const a = Math.atan2(z, x), s = Math.sin(a * 3 + y * 30) * Math.sin(y * 42 + a); return y < .165 ? rgb('#f3dfc0') : s > .55 ? rgb('#fff4e0') : rgb(c1); }), tint(stm.clone(), () => rgb('#f7ead2'))]); this.mushM = lam({ key: 'mush', fuzz: .15, uniforms: this.clapU = { uClap: { value: 0 } }, vpars: 'uniform float uClap;', vert: 'transformed.y*=1.+.18*uPulse*sin(uBeat*3.14159+instanceMatrix[3][0]); transformed.y*=1.+.30*uClap; transformed.y+=uClap*.07; transformed.xz*=1.+.16*uClap*step(.14,position.y);', post: 'outgoingLight+=diffuseColor.rgb*uStar*.55;' });
    ['#e4502f', '#f0a13a', '#c987d8'].forEach((c, i) => { const A = []; for (let k = 0; k < 26; k++) { const phi = r() * 6.283, q = r() < .6 ? 14.9 + r() * .5 : 7 + r() * 6; const b = at(phi, q); for (let j = 0; j < 1 + r() * 3; j++) { const p = b.clone().add(new Vector3((r() - .5) * .6, 0, (r() - .5) * .6)); if (!this.open(p, Math.hypot(p.x, p.z))) continue; p.y = H(p.x, p.z) - .02; A.push({ p, ry: r() * 6.28, s: .6 + r() * .9, tilt: (r() - .5) * .3 }); } } for (let k = 0; k < 7; k++) { const phi = (k * 3 + i) / 21 * 6.283, p = at(phi, 6.1 + (k + i) % 3 * .45); if (Math.abs(ang(phi - BRK)) < .2) continue; p.y = H(p.x, p.z) - .03; A.push({ p, ry: r() * 6.28, s: 1.15 + r() * .6, tilt: (r() - .5) * .2 }); } this.scatter(mk(c), this.mushM, A, { S: 8, w: 0 }); for (const o of A) { o.k = 'mush'; o.hy = .22; o.hr = .3; this.nat.push(o); } });
    const st = clay([ell([0, .12, 0], [.34, .22, .28], '#a7a79a'), ell([.18, .08, .1], [.2, .15, .18], '#94988f')], .07, (x, y, z, C, n) => { mixc(C, '#6f9a4a', sm(.55, .95, n[1]) * .75); }), S = []; for (let i = 0; i < 46; i++) { let p; if (i < 16) { const a = i / 16 * 6.283; p = new Vector3(PO.x + Math.cos(a) * (2.65 + r() * .2), 0, PO.z + Math.sin(a) * (2.65 + r() * .2)); if (Math.hypot(p.x, p.z) > 15.3) continue; } else if (i < 34) { const q = 9.4 + (i - 16) * .62; if (Math.abs(q - R) < 1.7) continue; p = at(BRK + (brookX(q) + (i % 2 ? 1 : -1) * (bw(q) + .2)) / q, q); } else { p = at(r() * 6.283, 7 + r() * 7); if (!this.open(p, Math.hypot(p.x, p.z))) continue; } p.y = H(p.x, p.z) - .05; S.push({ p, ry: r() * 6.28, s: .55 + r() * .75, c: tone(r, .1) }); } this.scatter(st, this.M.solid, S, { S: 8, w: 0 });
    const F = [], FN = [], FC = [], FI = [], fa = rgb('#2c6b3b'), fb = rgb('#8fc655'); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + r(), c = Math.cos(a), s = Math.sin(a), L_ = .55 + r() * .25; for (let i = 1; i < 11; i++) { const t = i / 11, x = L_ * t, y = .62 * t * (1.25 - t), w = .15 * Math.sin(Math.PI * Math.pow(t, .7)) + .01; for (const q of [-1, 1]) { const o = F.length / 3; const px = c * x, pz = s * x; F.push(px, y, pz, px + c * .05, y + .005, pz + s * .05, px + c * .06 - s * w * q, y - .05, pz + s * .06 + c * w * q); for (let j = 0; j < 3; j++) { FN.push(0, 1, 0); for (let e = 0; e < 3; e++) FC.push((fa[e] + (fb[e] - fa[e]) * t) * (j === 2 ? 1.1 : .85)); } FI.push(o, o + 1, o + 2); } } } const fg = new BufferGeometry(); fg.setAttribute('position', V(F, 3)); fg.setAttribute('normal', V(FN, 3)); fg.setAttribute('color', V(FC, 3)); fg.setIndex(FI); const FL = []; for (let i = 0; i < 90; i++) { const phi = r() * 6.283, q = i % 3 ? 10 + r() * 4 : 18.7 + r() * 1.5, p = at(phi, q); if (!this.open(p, q)) continue; p.y = H(p.x, p.z) - .02; FL.push({ p, ry: r() * 6.28, s: .8 + r() * .8, c: tone(r, .15) }); } this.scatter(fg, this.M.grass, FL, { S: 10, w: .3 });
  }
  // 時の色。k: 0夜明け 1朝 2ひる 3夕がた 4よいやみ 5星まつり
  /*@意味 時の色*/ time(k) { const n = Math.min(TIMES.length - 1.001, Math.max(0, k)), i = n | 0, f = n - i, A = TIMES[i], B = TIMES[i + 1]; const c = (key, u) => { u.copy(COL(A[key])).lerp(COL(B[key]), f); }, s = key => A[key] + (B[key] - A[key]) * f;
    c('skyT', U.uSkyT.value); c('skyH', U.uSkyH.value); c('skyS', U.uSkyS.value); c('fog', U.uFog.value); c('fogS', U.uFogSun.value); c('mistC', U.uMistC.value); c('rim', U.uRimC.value); c('sun', this.sun.color); this.sun.intensity = s('sunI'); c('hs', this.hemi.color); c('hg', this.hemi.groundColor); this.hemi.intensity = s('hI'); U.uSunC.value.copy(this.sun.color).multiplyScalar(this.sun.intensity / 3.14); U.uRimC.value.multiplyScalar(s('rI')); U.uFogD.value = s('fogD'); U.uMist.value = s('mist'); U.uStar.value = s('star'); U.uDap.value = s('dap'); this.elev = s('el'); this.azi = s('az'); this.tk = k; }
  // 合奏のとき、客席の方角だけ森がひらく（u: 0=いつもの森 1=ひらいた）
  part(phi, u) { for (const s of this.sectors) { if (s.far || !s.w || Math.abs(ang(s.phi - phi)) > 1.2) continue; let hit = 0; s.L.forEach((o, k) => { if (Math.hypot(o.p.x, o.p.z) < 6.5 || Math.abs(ang(Math.atan2(o.p.x, o.p.z) - phi)) > s.w) return; hit = 1; s.m.setMatrixAt(k, M4(o.p, (o.ry || 0) + u * .8, Math.max(.0001, (o.s ?? 1) * (1 - u)), o.tilt || 0)); }); if (hit) s.m.instanceMatrix.needsUpdate = true; } }
  follow(phi, focus) { // 太陽はカメラについてくる（歩いても光の当たり方がきれいなまま）
    const a = phi + this.azi, e = this.elev, d = U.uSun.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); this.sun.target.position.copy(focus); this.sun.position.copy(focus).addScaledVector(d, 34); this.sun.target.updateMatrixWorld();
    for (const s of this.sectors) s.m.visible = !(s.far && Math.abs(ang(s.phi - phi)) < 1.15); }
}
const WHITE = new Color(1, 1, 1), CC = {}; const COL = h => CC[h] || (CC[h] = new Color(h));
const tone = (r, a) => new Color(1 + (r() - .5) * a * 2, 1 + (r() - .5) * a, 1 + (r() - .5) * a * 2.4);
const TIMES = [
  { skyT: '#8fa6dc', skyH: '#ffd9c4', skyS: '#ff9f7a', fog: '#c3bfd6', fogS: '#ffd2b4', mistC: '#e6d9e4', rim: '#ffd8c0', sun: '#ffd2a6', sunI: 4.3, hs: '#b9c6ee', hg: '#8f8a94', hI: 1.6, rI: .6, fogD: .0155, mist: .5, star: 0, dap: .45, el: .52, az: -2.15 },
  { skyT: '#5cb0ea', skyH: '#fdf0d2', skyS: '#ffd28a', fog: '#bfe0dc', fogS: '#fff0c8', mistC: '#eef3e6', rim: '#fff0c4', sun: '#ffeabf', sunI: 5.0, hs: '#b4dcff', hg: '#8fa850', hI: 1.5, rI: .6, fogD: .0125, mist: .28, star: 0, dap: .62, el: .78, az: -1.95 },
  { skyT: '#3f9fe6', skyH: '#d9f0ee', skyS: '#fff0b8', fog: '#a9d8d2', fogS: '#f6f3cf', mistC: '#e6f2e2', rim: '#fff3c8', sun: '#fff0cc', sunI: 5.6, hs: '#acd9ff', hg: '#90ad4a', hI: 1.45, rI: .6, fogD: .0105, mist: .05, star: 0, dap: .7, el: .95, az: -1.8 },
  { skyT: '#7f8fd0', skyH: '#ffc983', skyS: '#ff8a3c', fog: '#e2b795', fogS: '#ffc277', mistC: '#ffdcae', rim: '#ffcf8a', sun: '#ffb766', sunI: 5.4, hs: '#c9bfe6', hg: '#a8875a', hI: 1.3, rI: .8, fogD: .0115, mist: .08, star: 0, dap: .62, el: .42, az: -2.35 },
  { skyT: '#27306e', skyH: '#a06a9c', skyS: '#c85a6a', fog: '#54508e', fogS: '#8a5f94', mistC: '#6f659f', rim: '#b9a0ff', sun: '#8f9cf0', sunI: 1.9, hs: '#7683d6', hg: '#4d4a70', hI: 1.35, rI: .55, fogD: .0125, mist: .12, star: .45, dap: .3, el: .8, az: 2.4 },
  { skyT: '#101a4e', skyH: '#3f4f9a', skyS: '#4a4a9a', fog: '#2a3a78', fogS: '#3c4a90', mistC: '#4d5aa6', rim: '#a9b8ff', sun: '#93a8ff', sunI: 1.8, hs: '#6478d6', hg: '#3d4270', hI: 1.25, rI: .5, fogD: .0125, mist: .1, star: 1, dap: .3, el: .9, az: 2.6 },
]; TIMES.push(TIMES[0], TIMES[0]);
